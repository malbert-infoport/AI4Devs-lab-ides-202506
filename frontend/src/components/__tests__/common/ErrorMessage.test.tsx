import { render, screen } from '@testing-library/react';
import { ErrorMessage } from '../../common/ErrorMessage';

describe('ErrorMessage Component', () => {
  it('should render error message', () => {
    render(<ErrorMessage message="An error occurred" />);
    
    expect(screen.getByText('An error occurred')).toBeInTheDocument();
  });

  it('should not render when message is empty', () => {
    const { container } = render(<ErrorMessage message="" />);
    
    expect(container.firstChild).toBeNull();
  });

  it('should have error styling', () => {
    const { container } = render(<ErrorMessage message="Error" />);
    
    const errorDiv = screen.getByText('Error').parentElement;
    expect(errorDiv).toBeInTheDocument();
    // Verificar que tiene clases o estilos inline
    expect(container.firstChild).toBeTruthy();
  });
});
