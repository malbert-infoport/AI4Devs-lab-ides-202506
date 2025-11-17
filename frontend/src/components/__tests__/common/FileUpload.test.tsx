import { render, screen, fireEvent } from '@testing-library/react';
import { FileUpload } from '../../common/FileUpload';

describe('FileUpload Component', () => {
  it('should render file upload input', () => {
    render(<FileUpload label="Upload CV" onFileSelect={() => {}} />);
    
    expect(screen.getByText('Upload CV')).toBeInTheDocument();
  });

  it('should call onFileSelect when file is selected', () => {
    const handleChange = jest.fn();
    
    render(<FileUpload label="Upload CV" onFileSelect={handleChange} />);
    
    const file = new File(['content'], 'cv.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText('Upload CV') as HTMLInputElement;
    
    Object.defineProperty(input, 'files', {
      value: [file],
      writable: false,
    });
    
    fireEvent.change(input);
    
    expect(handleChange).toHaveBeenCalledWith(file);
  });

  it('should show error message', () => {
    render(<FileUpload label="Upload CV" onFileSelect={() => {}} error="File too large" />);
    
    expect(screen.getByText('File too large')).toBeInTheDocument();
  });

  it('should accept PDF and DOCX files', () => {
    render(<FileUpload label="Upload CV" onFileSelect={() => {}} />);
    
    const input = screen.getByLabelText('Upload CV') as HTMLInputElement;
    expect(input.accept).toContain('.pdf');
    expect(input.accept).toContain('.docx');
  });

  it('should show file info text', () => {
    render(<FileUpload label="Upload CV" onFileSelect={() => {}} />);

    expect(screen.getByText(/Tamaño máximo: 10 MB/i)).toBeInTheDocument();
    expect(screen.getByText(/Formatos permitidos: PDF, DOCX/i)).toBeInTheDocument();
  });  it('should validate file type and show error', () => {
    const handleChange = jest.fn();
    
    render(<FileUpload label="Upload CV" onFileSelect={handleChange} />);
    
    const invalidFile = new File(['content'], 'image.jpg', { type: 'image/jpeg' });
    const input = screen.getByLabelText('Upload CV') as HTMLInputElement;
    
    Object.defineProperty(input, 'files', {
      value: [invalidFile],
      writable: false,
    });
    
    fireEvent.change(input);
    
    // Should not call with invalid file
    expect(handleChange).toHaveBeenCalledWith(null);
  });
});
