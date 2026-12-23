"""Offline unit tests for strict image cache validation."""
from pathlib import Path
import sys
import unittest
import struct

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from prepare_stock_photos import dimensions, validate_bytes

class StockPhotoTests(unittest.TestCase):
    def test_webp_canvas_size(self):
        # Minimal synthetic VP8X header; format/size checks only.
        raw=b'RIFF'+struct.pack('<I',22)+b'WEBPVP8X'+struct.pack('<I',10)+b'\0'*4+(479).to_bytes(3,'little')+(719).to_bytes(3,'little')
        self.assertEqual(dimensions(raw),(480,720))
        validate_bytes(raw,(480,720))
        with self.assertRaises(ValueError):
            validate_bytes(raw,(720,480))
    def test_invalid_image_rejected(self):
        with self.assertRaises(ValueError):
            validate_bytes(b'<html>error</html>',(480,720))
if __name__=='__main__':
    unittest.main()
