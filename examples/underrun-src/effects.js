// AI Sound Skill adaptation of UNDERRUN's Sonant-X build. Only the sound-effect generator remains.
// Gutted for js13k and modified to use Float32 buffers directly
// ~ Dominic Szablewski, phoboslab.org, Sep 2018

//
// Sonant-X
//
// Copyright (c) 2014 Nicolas Vanhoren
//
// Sonant-X is a fork of js-sonant by Marcus Geelnard and Jake Taylor. It is
// still published using the same license (zlib license, see below).
//
// Copyright (c) 2011 Marcus Geelnard
// Copyright (c) 2008-2009 Jake Taylor
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//	claim that you wrote the original software. If you use this software
//	in a product, an acknowledgment in the product documentation would be
//	appreciated but is not required.
//
// 2. Altered source versions must be plainly marked as such, and must not be
//	misrepresented as being the original software.
//
// 3. This notice may not be removed or altered from any source
//	distribution.

var sonantxr_generate_sound;

(function() {
var WAVE_SPS = 44100;					// Samples per second
var MAX_TIME = 33; // maximum time, in millis, that the generator can use consecutively

var audioCtx = null;

// Oscillators
function osc_sin(value)
{
	return _math.sin(value * 6.283184);
}

function osc_square(value)
{
	return osc_sin(value) < 0 ? -1 : 1;
}

function osc_saw(value)
{
	return (value % 1) - 0.5;
}

function osc_tri(value)
{
	var v2 = (value % 1) * 4;
	return v2 < 2 ? v2 - 1 : 3 - v2;
}

// Array of oscillator functions
var oscillators =
[
	osc_sin,
	osc_square,
	osc_saw,
	osc_tri
];

function getnotefreq(n)
{
	return 0.00390625 * _math.pow(1.059463094, n - 128);
}

function generateBuffer(samples) {
   return {
		left: new Float32Array(samples),
		right: new Float32Array(samples)
	};
}

function applyDelay(chnBuf, waveSamples, instr, rowLen) {
	var p1 = (instr.fx_delay_time * rowLen) >> 1;
	var t1 = instr.fx_delay_amt / 255;

	var n1 = 0;
	while(n1 < waveSamples - p1) {
		var b1 = n1;
		var l = (n1 + p1);
		chnBuf.left[l] += chnBuf.right[b1] * t1;
		chnBuf.right[l] += chnBuf.left[b1] * t1;
		n1++;
	}
}

function getAudioBuffer(ctx, mixBuf) {
	var buffer = ctx.createBuffer(2, mixBuf.left.length, WAVE_SPS); // Create Mono Source Buffer from Raw Binary
	buffer.getChannelData(0).set(mixBuf.left);
	buffer.getChannelData(1).set(mixBuf.right);
	return buffer;
}

var SoundGenerator = function(ctx, instr, rowLen) {
	this.ctx = ctx;
	this.instr = instr;
	this.rowLen = rowLen || 5605;

	this.osc_lfo = oscillators[instr.lfo_waveform];
	this.osc1 = oscillators[instr.osc1_waveform];
	this.osc2 = oscillators[instr.osc2_waveform];
	this.attack = instr.env_attack;
	this.sustain = instr.env_sustain;
	this.release = instr.env_release;
	this.panFreq = _math.pow(2, instr.fx_pan_freq - 8) / this.rowLen;
	this.lfoFreq = _math.pow(2, instr.lfo_freq - 8) / this.rowLen;
};

SoundGenerator.prototype._genSound = function(n, chnBuf, currentpos) {
	var c1 = 0;
	var c2 = 0;

	// Precalculate frequencues
	var o1t = getnotefreq(n + (this.instr.osc1_oct - 8) * 12 + this.instr.osc1_det) * (1 + 0.0008 * this.instr.osc1_detune);
	var o2t = getnotefreq(n + (this.instr.osc2_oct - 8) * 12 + this.instr.osc2_det) * (1 + 0.0008 * this.instr.osc2_detune);

	// State variable init
	var q = this.instr.fx_resonance / 255;
	var low = 0;
	var band = 0;

	var chnbufLength = chnBuf.left.length;
	var numSamples = this.attack + this.sustain + this.release - 1;

	for (var j = numSamples; j >= 0; --j) {
		var k = j + currentpos;

		// LFO
		var lfor = this.osc_lfo(k * this.lfoFreq) * this.instr.lfo_amt / 512 + 0.5;

		// Envelope
		var e = 1;
		if (j < this.attack) {
			e = j / this.attack;
		}
		else if (j >= this.attack + this.sustain) {
			e -= (j - this.attack - this.sustain) / this.release;
		}

		// Oscillator 1
		var t = o1t;
		if (this.instr.lfo_osc1_freq) {
			t += lfor;
		}
		if (this.instr.osc1_xenv) {
			t *= e * e
		}
		c1 += t;
		var rsample = this.osc1(c1) * this.instr.osc1_vol;

		// Oscillator 2
		t = o2t;
		if (this.instr.osc2_xenv) {
			t *= e * e;
		};
		c2 += t;
		rsample += this.osc2(c2) * this.instr.osc2_vol;

		// Noise oscillator
		if (this.instr.noise_fader) {
			rsample += (2*_math.random()-1) * this.instr.noise_fader * e;
		}

		rsample *= e / 255;

		// State variable filter
		var f = this.instr.fx_freq;
		if (this.instr.lfo_fx_freq) {
			f *= lfor;
		}
		f = 1.5 * _math.sin(f * 3.141592 / WAVE_SPS);
		low += f * band;
		var high = q * (rsample - band) - low;
		band += f * high;
		switch (this.instr.fx_filter) {
			case 1: // Hipass
				rsample = high;
				break;
			case 2: // Lopass
				rsample = low;
				break;
			case 3: // Bandpass
				rsample = band;
				break;
			case 4: // Notch
				rsample = low + high;
				break;
			default:
		}

		// Panning & master volume
		t = osc_sin(k * this.panFreq) * this.instr.fx_pan_amt / 512 + 0.5;
		rsample *= 0.00476 * this.instr.env_master; // 39 / 8192 = 0.00476

		// Add to 16-bit channel buffer
		// k = k * 2;
		if (k < chnbufLength) {
			chnBuf.left[k] += rsample * (1-t) ;
			chnBuf.right[k] += rsample * t;
		}
	}
};

SoundGenerator.prototype._createAudioBuffer = function(n, callBack) {
	var bufferSize = (this.attack + this.sustain + this.release - 1) + (32 * this.rowLen);
	var buffer = generateBuffer(bufferSize);
	this._genSound(n, buffer, 0);
	applyDelay(buffer, bufferSize, this.instr, this.rowLen);

	callBack(getAudioBuffer(this.ctx, buffer));
};

sonantxr_generate_sound = function(audio_ctx, instrument, note, callback) {
	var sound_generator = new SoundGenerator(audio_ctx, instrument);
	sound_generator._createAudioBuffer(note, callback);
};

})();

var
	sound_terminal = {
		osc1_oct: 6,
		osc1_det: 0,
		osc1_detune: 0,
		osc1_xenv: 0,
		osc1_vol: 0,
		osc1_waveform: 0,
		osc2_oct: 10,
		osc2_det: 0,
		osc2_detune: 0,
		osc2_xenv: 0,
		osc2_vol: 168,
		osc2_waveform: 3,
		noise_fader: 0,
		env_attack: 351,
		env_sustain: 0,
		env_release: 444,
		env_master: 192,
		fx_filter: 2,
		fx_freq: 7355,
		fx_resonance: 130,
		fx_delay_time: 3,
		fx_delay_amt: 36,
		fx_pan_freq: 0,
		fx_pan_amt: 0,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 0,
		lfo_freq: 0,
		lfo_amt: 0,
		lfo_waveform: 0
	},

	sound_shoot = {
		osc1_oct: 7,
		osc1_det: 0,
		osc1_detune: 0,
		osc1_xenv: 0,
		osc1_vol: 192,
		osc1_waveform: 0,
		osc2_oct: 2,
		osc2_det: 0,
		osc2_detune: 0,
		osc2_xenv: 0,
		osc2_vol: 192,
		osc2_waveform: 0,
		noise_fader: 28,
		env_attack: 269,
		env_sustain: 0,
		env_release: 444,
		env_master: 255,
		fx_filter: 0,
		fx_freq: 272,
		fx_resonance: 25,
		fx_delay_time: 5,
		fx_delay_amt: 29,
		fx_pan_freq: 0,
		fx_pan_amt: 47,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 0,
		lfo_freq: 0,
		lfo_amt: 0,
		lfo_waveform: 0
	},

	sound_hit = {
		osc1_oct: 8,
		osc1_det: 0,
		osc1_detune: 0,
		osc1_xenv: 1,
		osc1_vol: 160,
		osc1_waveform: 3,
		osc2_oct: 8,
		osc2_det: 0,
		osc2_detune: 0,
		osc2_xenv: 1,
		osc2_vol: 99,
		osc2_waveform: 2,
		noise_fader: 60,
		env_attack: 50,
		env_sustain: 200,
		env_release: 6800,
		env_master: 125,
		fx_filter: 4,
		fx_freq: 11025,
		fx_resonance: 254,
		fx_delay_time: 0,
		fx_delay_amt: 13,
		fx_pan_freq: 5,
		fx_pan_amt: 0,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 1,
		lfo_freq: 4,
		lfo_amt: 60,
		lfo_waveform: 0
	},

	sound_beep = {
		osc1_oct: 10,
		osc1_det: 0,
		osc1_detune: 0,
		osc1_xenv: 0,
		osc1_vol: 192,
		osc1_waveform: 2,
		osc2_oct: 6,
		osc2_det: 0,
		osc2_detune: 9,
		osc2_xenv: 0,
		osc2_vol: 192,
		osc2_waveform: 1,
		noise_fader: 0,
		env_attack: 137,
		env_sustain: 2000,
		env_release: 4611,
		env_master: 140,
		fx_filter: 1,
		fx_freq: 982,
		fx_resonance: 89,
		fx_delay_time: 6,
		fx_delay_amt: 25,
		fx_pan_freq: 6,
		fx_pan_amt: 77,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 1,
		lfo_freq: 3,
		lfo_amt: 69,
		lfo_waveform: 0
	},

	sound_hurt = {
		osc1_oct: 7,
		osc1_det: 3,
		osc1_detune: 140,
		osc1_xenv: 1,
		osc1_vol: 232,
		osc1_waveform: 3,
		osc2_oct: 6,
		osc2_det: 0,
		osc2_detune: 9,
		osc2_xenv: 0,
		osc2_vol: 30,
		osc2_waveform: 1,
		noise_fader: 17,
		env_attack: 4611,
		env_sustain: 1403,
		env_release: 34215,
		env_master: 256,
		fx_filter: 4,
		fx_freq: 948,
		fx_resonance: 196,
		fx_delay_time: 0,
		fx_delay_amt: 0,
		fx_pan_freq: 0,
		fx_pan_amt: 1,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 1,
		lfo_freq: 13,
		lfo_amt: 255,
		lfo_waveform: 2
	},

	sound_pickup = {
		osc1_oct: 5,
		osc1_det: 0,
		osc1_detune: 0,
		osc1_xenv: 1,
		osc1_vol: 97,
		osc1_waveform: 0,
		osc2_oct: 8,
		osc2_det: 0,
		osc2_detune: 0,
		osc2_xenv: 1,
		osc2_vol: 204,
		osc2_waveform: 0,
		noise_fader: 0,
		env_attack: 4298,
		env_sustain: 927,
		env_release: 1403,
		env_master: 255,
		fx_filter: 2,
		fx_freq: 484,
		fx_resonance: 134,
		fx_delay_time: 3,
		fx_delay_amt: 35,
		fx_pan_freq: 4,
		fx_pan_amt: 72,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 1,
		lfo_freq: 6,
		lfo_amt: 231,
		lfo_waveform: 0
	},

	sound_explode = {
		osc1_oct: 8,
		osc1_det: 0,
		osc1_detune: 0,
		osc1_xenv: 1,
		osc1_vol: 147,
		osc1_waveform: 1,
		osc2_oct: 6,
		osc2_det: 0,
		osc2_detune: 0,
		osc2_xenv: 1,
		osc2_vol: 159,
		osc2_waveform: 1,
		noise_fader: 255,
		env_attack: 197,
		env_sustain: 1234,
		env_release: 21759,
		env_master: 232,
		fx_filter: 2,
		fx_freq: 1052,
		fx_resonance: 255,
		fx_delay_time: 4,
		fx_delay_amt: 73,
		fx_pan_freq: 3,
		fx_pan_amt: 25,
		lfo_osc1_freq: 0,
		lfo_fx_freq: 0,
		lfo_freq: 0,
		lfo_amt: 0,
		lfo_waveform: 0
	};
