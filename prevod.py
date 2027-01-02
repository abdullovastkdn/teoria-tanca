# in/ID.bin (Word, AES-GCM: 12 bytes iv + data) -> out/ID.bin (PDF, same lock) or out/ID.err ("key" or "doc")
import glob, os, subprocess, tempfile
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

for f in glob.glob('out/*'):
    if not f.endswith('.txt'):
        os.remove(f)
for f in glob.glob('in/*.bin'):
    i = os.path.basename(f)[:-4]
    data = open(f, 'rb').read()
    os.remove(f)
    err = 'key'
    try:
        k = AESGCM(bytes.fromhex(os.environ.get('PDF_KEY', '').strip()))
        word = k.decrypt(data[:12], data[12:], None)
        err = 'doc'
        with tempfile.TemporaryDirectory() as d:
            open(d + '/a.docx', 'wb').write(word)
            subprocess.run(['soffice', '-env:UserInstallation=file://' + d + '/lo', '--headless', '--convert-to', 'pdf', '--outdir', d, d + '/a.docx'],
                           check=True, timeout=240, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            pdf = open(d + '/a.pdf', 'rb').read()
        iv = os.urandom(12)
        open(f'out/{i}.bin', 'wb').write(iv + k.encrypt(iv, pdf, None))
        print('ok')
    except Exception as e:
        open(f'out/{i}.err', 'w').write(err)
        print('failed:', err, type(e).__name__)
