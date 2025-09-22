const fs = require('fs');
const zlib = require('zlib');
const crypto = require('crypto');
const { Transform } = require('stream');

class EncryptStream extends Transform {
    constructor(key, vector) {
        super();
        this.cipher = crypto.createCipheriv('aes-256-cbc', key, vector);
    }

    _transform(chunk, encoding, callback) {
        const encrypted = this.cipher.update(chunk);
        this.push(encrypted);
        callback();
    }

    _flush(callback) {
        this.push(this.cipher.final());
        callback();
    }
}

const key = crypto.randomBytes(32);
const vector = crypto.randomBytes(16);

const readableStream = fs.createReadStream('input.txt');
const gzipStream = zlib.createGzip();
const encryptStream = new EncryptStream(key, vector);
const writableStream = fs.createWriteStream('output.txt.gz.enc');

readableStream
    .pipe(gzipStream)
    .pipe(encryptStream)
    .pipe(writableStream);

console.log('Streaming -> compressing -> encrypting -> writing data...');
