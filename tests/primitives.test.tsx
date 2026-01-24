import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Card, CardHeader, CardContent, Button, Chip, Input, Select } from '../src/components/primitives';

describe('Primitive Components - Unit Tests', () => {
  describe('Card Components', () => {
    it('Card renders with correct structure and classes', () => {
      const { container } = render(<Card data-testid="card">Test Content</Card>);
      const element = container.firstChild as HTMLElement;
      
      // Verify it's a div element
      expect(element.tagName).toBe('DIV');
      
      // Verify default classes
      expect(element.className).toContain('rounded-xl');
      expect(element.className).toContain('border');
      expect(element.className).toContain('border-border');
      expect(element.className).toContain('bg-surface');
      expect(element.className).toContain('shadow-soft');
      
      // Verify content is rendered
      expect(element.textContent).toBe('Test Content');
    });

    it('CardHeader renders with correct structure and classes', () => {
      const { container } = render(<CardHeader>Header Content</CardHeader>);
      const element = container.firstChild as HTMLElement;
      
      // Verify it's a div element
      expect(element.tagName).toBe('DIV');
      
      // Verify default classes
      expect(element.className).toContain('p-4');
      expect(element.className).toContain('md:p-6');
      expect(element.className).toContain('border-b');
      expect(element.className).toContain('border-border');
      
      // Verify content is rendered
      expect(element.textContent).toBe('Header Content');
    });

    it('CardContent renders with correct structure and classes', () => {
      const { container } = render(<CardContent>Content Text</CardContent>);
      const element = container.firstChild as HTMLElement;
      
      // Verify it's a div element
      expect(element.tagName).toBe('DIV');
      
      // Verify default classes
      expect(element.className).toContain('p-4');
      expect(element.className).toContain('md:p-6');
      
      // Verify content is rendered
      expect(element.textContent).toBe('Content Text');
    });
  });

  describe('Button Component', () => {
    it('Button with primary variant renders correct classes', () => {
      const { container } = render(<Button variant="primary">Click Me</Button>);
      const element = container.firstChild as HTMLElement;
      
      // Verify it's a button element
      expect(element.tagName).toBe('BUTTON');
      
      // Verify base classes
      expect(element.className).toContain('inline-flex');
      expect(element.className).toContain('items-center');
      expect(element.className).toContain('justify-center');
      expect(element.className).toContain('gap-2');
      expect(element.className).toContain('rounded-lg');
      expect(element.className).toContain('px-4');
      expect(element.className).toContain('py-2');
      expect(element.className).toContain('text-sm');
      expect(element.className).toContain('font-semibold');
      expect(element.className).toContain('transition');
      
      // Verify primary variant classes
      expect(element.className).toContain('bg-brand');
      expect(element.className).toContain('text-ink');
      expect(element.className).toContain('shadow-soft');
      
      // Verify content
      expect(element.textContent).toBe('Click Me');
    });

    it('Button with secondary variant renders correct classes', () => {
      const { container } = render(<Button variant="secondary">Cancel</Button>);
      const element = container.firstChild as HTMLElement;
      
      // Verify secondary variant classes
      expect(element.className).toContain('bg-surface');
      expect(element.className).toContain('text-text');
      expect(element.className).toContain('border');
      expect(element.className).toContain('border-border');
      expect(element.className).toContain('hover:bg-bg');
    });

    it('Button with danger variant renders correct classes', () => {
      const { container } = render(<Button variant="danger">Delete</Button>);
      const element = container.firstChild as HTMLElement;
      
      // Verify danger variant classes
      expect(element.className).toContain('bg-danger');
      expect(element.className).toContain('text-white');
      expect(element.className).toContain('shadow-soft');
    });

    it('Button defaults to primary variant when no variant specified', () => {
      const { container } = render(<Button>Default Button</Button>);
      const element = container.firstChild as HTMLElement;
      
      // Should have primary variant classes
      expect(element.className).toContain('bg-brand');
      expect(element.className).toContain('text-ink');
    });
  });

  describe('Chip Component', () => {
    it('Chip with ok tone renders correct classes', () => {
      const { container } = render(<Chip tone="ok">Success</Chip>);
      const element = container.firstChild as HTMLElement;
      
      // Verify it's a span element
      expect(element.tagName).toBe('SPAN');
      
      // Verify base classes
      expect(element.className).toContain('inline-flex');
      expect(element.className).toContain('items-center');
      expect(element.className).toContain('rounded-full');
      expect(element.className).toContain('border');
      expect(element.className).toContain('px-2');
      expect(element.className).toContain('py-0.5');
      expect(element.className).toContain('text-xs');
      expect(element.className).toContain('font-medium');
      
      // Verify ok tone classes
      expect(element.className).toContain('border-ok/30');
      expect(element.className).toContain('bg-ok/10');
      expect(element.className).toContain('text-ok');
      
      // Verify content
      expect(element.textContent).toBe('Success');
    });

    it('Chip with warn tone renders correct classes', () => {
      const { container } = render(<Chip tone="warn">Warning</Chip>);
      const element = container.firstChild as HTMLElement;
      
      // Verify warn tone classes
      expect(element.className).toContain('border-warn/30');
      expect(element.className).toContain('bg-warn/10');
      expect(element.className).toContain('text-warn');
    });

    it('Chip with danger tone renders correct classes', () => {
      const { container } = render(<Chip tone="danger">Error</Chip>);
      const element = container.firstChild as HTMLElement;
      
      // Verify danger tone classes
      expect(element.className).toContain('border-danger/30');
      expect(element.className).toContain('bg-danger/10');
      expect(element.className).toContain('text-danger');
    });

    it('Chip with info tone renders correct classes', () => {
      const { container } = render(<Chip tone="info">Information</Chip>);
      const element = container.firstChild as HTMLElement;
      
      // Verify info tone classes
      expect(element.className).toContain('border-sky/30');
      expect(element.className).toContain('bg-sky/10');
      expect(element.className).toContain('text-sky');
    });

    it('Chip with neutral tone renders correct classes', () => {
      const { container } = render(<Chip tone="neutral">Neutral</Chip>);
      const element = container.firstChild as HTMLElement;
      
      // Verify neutral tone classes
      expect(element.className).toContain('border-border');
      expect(element.className).toContain('bg-bg');
      expect(element.className).toContain('text-muted');
    });

    it('Chip defaults to neutral tone when no tone specified', () => {
      const { container } = render(<Chip>Default Chip</Chip>);
      const element = container.firstChild as HTMLElement;
      
      // Should have neutral tone classes
      expect(element.className).toContain('border-border');
      expect(element.className).toContain('bg-bg');
      expect(element.className).toContain('text-muted');
    });
  });

  describe('Input Component', () => {
    it('Input renders with correct attributes and classes', () => {
      const { container } = render(<Input placeholder="Enter text" />);
      const element = container.firstChild as HTMLElement;
      
      // Verify it's an input element
      expect(element.tagName).toBe('INPUT');
      
      // Verify default classes
      expect(element.className).toContain('h-10');
      expect(element.className).toContain('w-full');
      expect(element.className).toContain('rounded-lg');
      expect(element.className).toContain('border');
      expect(element.className).toContain('border-border');
      expect(element.className).toContain('bg-surface');
      expect(element.className).toContain('px-3');
      expect(element.className).toContain('text-sm');
      expect(element.className).toContain('placeholder:text-muted');
      expect(element.className).toContain('focus:outline-none');
      expect(element.className).toContain('focus:ring-2');
      expect(element.className).toContain('focus:ring-brand/40');
      
      // Verify placeholder attribute
      expect(element.getAttribute('placeholder')).toBe('Enter text');
    });

    it('Input accepts and passes through HTML attributes', () => {
      const { container } = render(
        <Input 
          type="email" 
          name="email" 
          value="test@example.com" 
          disabled 
          readOnly
        />
      );
      const element = container.firstChild as HTMLInputElement;
      
      // Verify attributes are passed through
      expect(element.type).toBe('email');
      expect(element.name).toBe('email');
      expect(element.value).toBe('test@example.com');
      expect(element.disabled).toBe(true);
      expect(element.readOnly).toBe(true);
    });
  });

  describe('Select Component', () => {
    it('Select renders with correct attributes and classes', () => {
      const { container } = render(
        <Select>
          <option value="1">Option 1</option>
          <option value="2">Option 2</option>
        </Select>
      );
      const element = container.firstChild as HTMLElement;
      
      // Verify it's a select element
      expect(element.tagName).toBe('SELECT');
      
      // Verify default classes
      expect(element.className).toContain('h-10');
      expect(element.className).toContain('w-full');
      expect(element.className).toContain('rounded-lg');
      expect(element.className).toContain('border');
      expect(element.className).toContain('border-border');
      expect(element.className).toContain('bg-surface');
      expect(element.className).toContain('px-3');
      expect(element.className).toContain('text-sm');
      expect(element.className).toContain('focus:outline-none');
      expect(element.className).toContain('focus:ring-2');
      expect(element.className).toContain('focus:ring-brand/40');
      
      // Verify options are rendered
      const options = element.querySelectorAll('option');
      expect(options.length).toBe(2);
      expect(options[0].textContent).toBe('Option 1');
      expect(options[1].textContent).toBe('Option 2');
    });

    it('Select accepts and passes through HTML attributes', () => {
      const { container } = render(
        <Select name="category" disabled>
          <option>Choose one</option>
        </Select>
      );
      const element = container.firstChild as HTMLSelectElement;
      
      // Verify attributes are passed through
      expect(element.name).toBe('category');
      expect(element.disabled).toBe(true);
    });
  });
});
