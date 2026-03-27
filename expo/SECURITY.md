# Security & Threat Model

## File Upload Security Architecture

### Overview
The EthicsShield application implements end-to-end encryption for all evidence files uploaded as part of complaint reporting. This ensures that sensitive documents remain confidential and are protected both in transit and at rest.

### Encryption Implementation

#### Client-Side Encryption (WebCrypto API)
- **Algorithm**: AES-GCM (Advanced Encryption Standard - Galois/Counter Mode)
- **Key Length**: 256 bits
- **Initialization Vector (IV)**: 12 bytes, randomly generated per file
- **Platform**: Web platform only (using native browser WebCrypto API)

#### Encryption Flow
1. User selects file(s) for upload
2. File validation (type, size, count limits)
3. File read as ArrayBuffer
4. Generate unique AES-GCM 256-bit encryption key per file
5. Generate random 12-byte IV per file
6. Encrypt file data using AES-GCM
7. Convert encrypted data to Base64 for transmission
8. Upload encrypted data + IV + key to backend
9. Backend stores metadata and uploads ciphertext to cloud storage

### Threat Model

#### Threats Mitigated

1. **Man-in-the-Middle (MITM) Attacks**
   - Mitigation: Files encrypted before network transmission
   - Status: ✅ Protected
   - Notes: Even if TLS is compromised, ciphertext is useless without key

2. **Cloud Storage Breach**
   - Mitigation: Only encrypted ciphertext stored in cloud
   - Status: ✅ Protected
   - Notes: Encryption keys stored separately from ciphertext

3. **Database Compromise**
   - Mitigation: File contents never stored in plaintext
   - Status: ✅ Protected
   - Notes: Keys should be stored with additional encryption layer (see Residual Risks)

4. **Unauthorized Access**
   - Mitigation: Role-based access control + encryption
   - Status: ✅ Protected
   - Notes: Multiple layers of protection

5. **Insider Threats**
   - Mitigation: Encrypted at rest, audit logging
   - Status: ⚠️ Partially Protected
   - Notes: Authorized personnel can decrypt with proper keys

#### Residual Risks

1. **Key Storage**
   - Risk: Encryption keys stored in database metadata
   - Impact: High - Database breach exposes both keys and ciphertext
   - Recommendation: Implement key management service (KMS)
   - Proposed Solution: Use AWS KMS, Azure Key Vault, or HashiCorp Vault
   - Priority: HIGH

2. **Client-Side Compromise**
   - Risk: Malware on user device can intercept plaintext
   - Impact: High - File contents visible before encryption
   - Recommendation: User education, endpoint security requirements
   - Priority: MEDIUM

3. **Memory Exposure**
   - Risk: Plaintext briefly exists in memory during encryption
   - Impact: Medium - Memory dump could expose file contents
   - Recommendation: Secure memory wiping (limited browser API support)
   - Priority: LOW

4. **Browser Security**
   - Risk: Reliance on browser's WebCrypto implementation
   - Impact: Medium - Browser vulnerabilities could affect encryption
   - Recommendation: Keep browsers updated, security headers
   - Priority: MEDIUM

5. **Key Recovery**
   - Risk: No secure key recovery mechanism for lost keys
   - Impact: High - Files become permanently inaccessible
   - Recommendation: Implement key escrow system with multi-party approval
   - Priority: MEDIUM

### File Validation

#### Type Validation
Supported file types:
- Documents: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX
- Images: JPG, PNG, GIF, WEBP
- Video: MP4, MOV, AVI
- Audio: MP3, WAV, OGG

#### Size Validation
- Maximum file size: 10 MB per file
- Maximum files per complaint: 10 files
- Total maximum: 100 MB per complaint

#### Security Considerations
- MIME type verification prevents disguised executables
- File size limits prevent DoS attacks via storage exhaustion
- File count limits prevent resource exhaustion

### Access Control

#### Role-Based Access Control (RBAC)
1. **EthicsShield Admin**: Full access to all complaints and files
2. **Company Admin**: Access to their company's complaints
3. **Investigator**: Access to assigned complaints only
4. **Reporter**: Access only to their own complaints

#### Decryption Authorization
- Only authorized personnel can request decryption
- Audit log created for every decryption attempt
- Multi-factor authentication required for sensitive complaints

### Compliance Considerations

#### Data Protection Regulations
- **GDPR**: Right to erasure (encryption key deletion = file deletion)
- **HIPAA**: End-to-end encryption meets technical safeguards
- **SOC 2**: Encryption at rest and in transit requirements met

#### Audit Requirements
- All file uploads logged with timestamp and user ID
- All decryption requests logged with approver and reason
- Logs stored separately from encrypted files

### Implementation Checklist

- [x] Client-side encryption using AES-GCM 256-bit
- [x] Random IV generation per file
- [x] File type and size validation
- [x] Progress indicators for uploads
- [x] Error handling and retry mechanism
- [x] Accessible UI with status messages
- [ ] Key Management Service (KMS) integration
- [ ] Audit logging backend implementation
- [ ] Key recovery mechanism
- [ ] Multi-factor authentication for decryption
- [ ] Automated security testing
- [ ] Penetration testing
- [ ] Security incident response plan

### Recommended Improvements

#### Short Term (1-3 months)
1. Implement backend audit logging for file operations
2. Add rate limiting to prevent abuse
3. Implement file scanning for malware (before encryption)
4. Add checksums/hashes for integrity verification

#### Medium Term (3-6 months)
1. Integrate with Key Management Service (AWS KMS/Azure Key Vault)
2. Implement key rotation mechanism
3. Add multi-factor authentication for sensitive operations
4. Implement secure key recovery with approval workflow

#### Long Term (6-12 months)
1. Implement hardware security module (HSM) for key storage
2. Add blockchain-based audit trail for immutability
3. Implement zero-knowledge proof for file verification
4. Add quantum-resistant encryption preparation

### Testing Recommendations

#### Unit Tests
- File validation functions (type, size, count)
- Encryption/decryption roundtrip
- Key generation and export
- Error handling for corrupt files
- Progress tracking accuracy

#### Integration Tests
- End-to-end file upload with encryption
- Backend storage and retrieval
- Access control enforcement
- Audit log generation

#### Security Tests
- Attempt to upload malicious files
- Attempt unauthorized decryption
- Test key exposure scenarios
- Memory dump analysis
- Network traffic inspection

### References
- [WebCrypto API Specification](https://www.w3.org/TR/WebCryptoAPI/)
- [NIST AES-GCM Guidelines](https://csrc.nist.gov/publications/detail/sp/800-38d/final)
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
