import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '../../common/Input';

describe('Input Component', () => {
  it('should render input with label', () => {
    render(<Input label="Test Label" value="" onChange={() => {}} />);
    
    expect(screen.getByLabelText('Test Label')).toBeInTheDocument();
  });

  it('should show required indicator', () => {
    render(<Input label="Test Label" value="" onChange={() => {}} required />);
    
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('should call onChange when value changes', () => {
    const handleChange = jest.fn();
    
    render(<Input label="Test Label" value="" onChange={handleChange} />);
    
    const input = screen.getByLabelText('Test Label');
    fireEvent.change(input, { target: { value: 'test' } });
    
    expect(handleChange).toHaveBeenCalled();
  });

  it('should display error message', () => {
    render(<Input label="Test Label" value="" onChange={() => {}} error="Error message" />);
    
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('should be disabled when disabled prop is true', () => {
    render(<Input label="Test Label" value="" onChange={() => {}} disabled />);
    
    const input = screen.getByLabelText('Test Label');
    expect(input).toBeDisabled();
  });

  it('should render with placeholder', () => {
    render(<Input label="Test Label" value="" onChange={() => {}} placeholder="Enter text" />);
    
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });
});
