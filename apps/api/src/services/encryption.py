"""Per-user envelope encryption using AES-256-GCM.

Each student gets their own encryption key ID. The Data Encryption Key (DEK)
is derived deterministically using HKDF from the master KMS key and the user's key ID,
ensuring per-user isolation without external key server latency in the prototype.
"""

import os
import uuid
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes

from ..config import settings


def generate_key_id() -> str:
    """Generate a unique key identifier for a user."""
    return f"dek-{uuid.uuid4()}"


def _derive_dek(user_key_id: str) -> bytes:
    """Derive a 256-bit AES key for a specific user using HKDF."""
    master_key = settings.kms_master_key.encode("utf-8")
    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=None,
        info=user_key_id.encode("utf-8"),
    )
    return hkdf.derive(master_key)


def encrypt_data(plaintext: str, user_key_id: str) -> bytes:
    """Encrypt plaintext string using AES-256-GCM.
    Returns: 12-byte IV + ciphertext + 16-byte auth tag.
    """
    dek = _derive_dek(user_key_id)
    aesgcm = AESGCM(dek)
    iv = os.urandom(12)
    ciphertext = aesgcm.encrypt(iv, plaintext.encode("utf-8"), associated_data=user_key_id.encode("utf-8"))
    return iv + ciphertext


def decrypt_data(data: bytes, user_key_id: str) -> str:
    """Decrypt AES-256-GCM encrypted binary data."""
    if len(data) < 28:
        raise ValueError("Invalid encrypted data length")
    iv = data[:12]
    ciphertext = data[12:]
    dek = _derive_dek(user_key_id)
    aesgcm = AESGCM(dek)
    decrypted_bytes = aesgcm.decrypt(iv, ciphertext, associated_data=user_key_id.encode("utf-8"))
    return decrypted_bytes.decode("utf-8")
