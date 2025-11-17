import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../../common/Button';

describe('Button Component', () => {
  it('should render button with text', () => {
    render(<Button onClick={() => {}}>Click me</Button>);
    
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const handleClick = jest.fn();
    
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByText('Click me'));
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('should render with primary variant by default', () => {
    render(<Button onClick={() => {}}>Button</Button>);
    
    const button = screen.getByText('Button');
    expect(button).toHaveStyle({ backgroundColor: expect.any(String) });
  });

  it('should render with secondary variant', () => {
    render(<Button onClick={() => {}} variant="secondary">Button</Button>);
    
    const button = screen.getByText('Button');
    expect(button).toBeInTheDocument();
  });

  it('should render with danger variant', () => {
    render(<Button onClick={() => {}} variant="danger">Button</Button>);
    
    const button = screen.getByText('Button');
    expect(button).toBeInTheDocument();
  });

  it('should show loading text when loading', () => {
    render(<Button onClick={() => {}} loading>Submit</Button>);
    
    expect(screen.getByText('Cargando...')).toBeInTheDocument();
  });

  it('should be disabled when loading', () => {
    render(<Button onClick={() => {}} loading>Submit</Button>);
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });
});
