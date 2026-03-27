# SecureFileUpload Testing Guide

## Unit Tests to Implement

### Component Rendering Tests
```typescript
describe('SecureFileUpload Rendering', () => {
  it('renders upload area with correct text for web platform')
  it('renders upload area with correct text for mobile platform')
  it('displays supported formats list')
  it('displays security note about encryption')
  it('shows file count limit (X/10)')
  it('renders disabled state correctly')
})
```

### File Validation Tests
```typescript
describe('File Validation', () => {
  it('accepts PDF files')
  it('accepts DOC/DOCX files')
  it('accepts XLS/XLSX files')
  it('accepts PPT/PPTX files')
  it('accepts JPG/PNG/GIF/WEBP images')
  it('accepts MP4/MOV/AVI videos')
  it('accepts MP3/WAV/OGG audio')
  it('rejects executable files')
  it('rejects files over 10MB')
  it('rejects upload when 10 files already uploaded')
  it('displays validation error messages')
  it('auto-dismisses validation errors after 5 seconds')
})
```

### File Upload Flow Tests
```typescript
describe('File Upload Process', () => {
  it('processes selected file correctly')
  it('generates unique file ID')
  it('creates preview URL for images')
  it('does not create preview URL for documents')
  it('updates upload progress from 0 to 100')
  it('changes status from pending -> uploading -> success')
  it('encrypts file using AES-GCM 256-bit')
  it('generates random IV per file')
  it('converts encrypted data to Base64')
  it('calls onFilesChange with updated file list')
})
```

### Encryption Tests
```typescript
describe('Client-Side Encryption', () => {
  it('generates AES-GCM 256-bit encryption key')
  it('generates random 12-byte IV')
  it('encrypts file data successfully')
  it('exports encryption key as JSON string')
  it('converts ciphertext to Base64')
  it('converts IV to Base64')
  it('only works on web platform')
  it('throws error on non-web platforms')
})
```

### File Management Tests
```typescript
describe('File Management', () => {
  it('removes file when X button clicked')
  it('cleans up preview URL when file removed')
  it('retries upload on error')
  it('resets progress on retry')
  it('disables remove button during upload')
  it('shows retry button only on error status')
})
```

### Status Display Tests
```typescript
describe('Upload Status Display', () => {
  it('shows progress bar during upload')
  it('displays percentage correctly')
  it('shows spinner during upload')
  it('shows checkmark on success')
  it('shows error icon on failure')
  it('displays error message')
  it('shows "Encrypted & uploaded" on success')
  it('updates status in real-time')
})
```

### File Type Icons Tests
```typescript
describe('File Type Icons', () => {
  it('displays PDF icon for PDF files')
  it('displays Word icon for DOC/DOCX')
  it('displays Excel icon for XLS/XLSX')
  it('displays PowerPoint icon for PPT/PPTX')
  it('displays image icon for JPG/PNG')
  it('displays video icon for MP4/MOV')
  it('displays music icon for MP3/WAV')
  it('uses correct colors for each file type')
  it('shows image preview for uploaded images')
})
```

### Drag and Drop Tests (Web Only)
```typescript
describe('Drag and Drop', () => {
  it('highlights drop zone on drag over')
  it('unhighlights drop zone on drag leave')
  it('processes dropped files on drop')
  it('validates dropped files')
  it('handles multiple files dropped')
  it('ignores drag events when disabled')
  it('only works on web platform')
})
```

### File Size Formatting Tests
```typescript
describe('File Size Formatting', () => {
  it('formats bytes correctly (0 B)')
  it('formats kilobytes correctly (1.50 KB)')
  it('formats megabytes correctly (2.50 MB)')
  it('formats gigabytes correctly (1.00 GB)')
  it('rounds to 2 decimal places')
})
```

### Accessibility Tests
```typescript
describe('Accessibility', () => {
  it('has accessible testID props')
  it('provides accessible labels for buttons')
  it('disables interactions when disabled prop is true')
  it('shows clear error messages')
  it('provides retry option on failure')
  it('has keyboard-accessible file picker')
})
```

### Integration Tests
```typescript
describe('Integration Tests', () => {
  it('completes full upload flow from selection to success')
  it('handles concurrent file uploads')
  it('maintains upload queue correctly')
  it('persists file metadata correctly')
  it('integrates with backend upload endpoint')
  it('handles network failures gracefully')
})
```

## Testing Tools Required

- **Jest**: Test runner and assertion library
- **React Native Testing Library**: Component testing
- **@testing-library/react-hooks**: Hook testing
- **jest-fetch-mock**: Mock fetch requests
- **crypto polyfill**: Mock WebCrypto API for Node environment

## Test Environment Setup

```typescript
// jest.setup.js
global.crypto = {
  subtle: {
    generateKey: jest.fn(),
    encrypt: jest.fn(),
    decrypt: jest.fn(),
    exportKey: jest.fn(),
    importKey: jest.fn(),
  },
  getRandomValues: jest.fn((arr) => {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  }),
};

global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock FileReader
global.FileReader = class {
  readAsArrayBuffer() {
    setTimeout(() => {
      this.onload({ target: { result: new ArrayBuffer(8) } });
    }, 0);
  }
};
```

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test SecureFileUpload

# Run in watch mode
npm test -- --watch
```

## Coverage Goals

- **Statements**: > 90%
- **Branches**: > 85%
- **Functions**: > 90%
- **Lines**: > 90%

## Manual Testing Checklist

### Web Platform
- [ ] Drag and drop single file
- [ ] Drag and drop multiple files
- [ ] Click to browse and select files
- [ ] Upload PDF file
- [ ] Upload Word document
- [ ] Upload Excel spreadsheet
- [ ] Upload PowerPoint presentation
- [ ] Upload image (JPG/PNG)
- [ ] Upload video (MP4)
- [ ] Upload audio (MP3)
- [ ] Try to upload unsupported file type
- [ ] Try to upload file > 10MB
- [ ] Try to upload 11th file
- [ ] Remove file during upload
- [ ] Remove file after upload
- [ ] Retry failed upload
- [ ] Verify progress bar updates
- [ ] Verify status changes correctly
- [ ] Check image preview displays
- [ ] Check encryption happens (console logs)

### Mobile Platform
- [ ] Tap to open file picker
- [ ] Select single file
- [ ] Select multiple files (if supported)
- [ ] All file types work as on web
- [ ] Validation works as on web
- [ ] Remove files works as on web
- [ ] Retry works as on web
- [ ] No drag-and-drop UI shown

### Error Scenarios
- [ ] Network failure during upload
- [ ] Browser rejects file picker
- [ ] Encryption fails
- [ ] Out of memory with large file
- [ ] Concurrent upload failures

## Performance Testing

- Upload 10 files of 10MB each (100MB total)
- Measure time from selection to completion
- Monitor memory usage during upload
- Check UI responsiveness during upload
- Verify no memory leaks after removal
