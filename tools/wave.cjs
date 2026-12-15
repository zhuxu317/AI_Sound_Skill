// Encode little-endian interleaved PCM16 stereo as a standard WAV file.
module.exports = function wav(raw, rate) {
  const bytes = Buffer.alloc(44);
  bytes.write("RIFF"); bytes.writeUInt32LE(36 + raw.length, 4);
  bytes.write("WAVEfmt ", 8); bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(2, 22);
  bytes.writeUInt32LE(rate, 24); bytes.writeUInt32LE(4*rate, 28);
  bytes.writeUInt16LE(4, 32); bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36); bytes.writeUInt32LE(raw.length, 40);
  return Buffer.concat([bytes,raw]);
};
