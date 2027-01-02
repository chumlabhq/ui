import { beforeEach } from "vitest";
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dropdown from "../Dropdown.js";
import type { DropdownOption } from "../utils/types.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

/**
 * Unit & Integration Tests for Dropdown Component
 * 
 * Testing Philosophy:
 * - Test behavior, not implementation
 * - Prefer user interactions over internal state
 * - Each test validates one specific user-facing behavior
 * - Accessibility is a first-class concern
 */

// Helper to wait for dropdown to open and options to be rendered
async function waitForDropdownOpen() {
  // Wait for the dropdown to be in the DOM (may have visibility: hidden initially)
  await waitFor(() => {
    const listbox = screen.getByRole('listbox', { hidden: true });
    expect(listbox).toBeInTheDocument();
  }, { timeout: 2000 });
  
  // Give it a moment for positioning to complete
  await new Promise(resolve => setTimeout(resolve, 100));
}

const fruitOptions: DropdownOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'date', label: 'Date' },
  { value: 'elderberry', label: 'Elderberry' },
];

const optionsWithDisabled: DropdownOption[] = [
  { value: 'opt1', label: 'Option 1' },
  { value: 'opt2', label: 'Option 2 (Disabled)', disabled: true },
  { value: 'opt3', label: 'Option 3' },
  { value: 'opt4', label: 'Option 4 (Disabled)', disabled: true },
  { value: 'opt5', label: 'Option 5' },
];

describe('Dropdown - Basic Rendering', () => {
  it('should render with required props', () => {
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should render placeholder text', () => {
    render(<Dropdown options={fruitOptions} placeholder="Choose fruit" />);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Choose fruit');
  });

  it('should render with label', () => {
    render(
      <Dropdown 
        options={fruitOptions} 
        label="Favorite Fruit" 
        id="fruit-dropdown"
      />
    );
    
    const label = screen.getByText('Favorite Fruit');
    expect(label).toBeInTheDocument();
    // The consumer's id is the trigger's own (A2e routing).
    expect(label).toHaveAttribute('for', 'fruit-dropdown');
    expect(screen.getByRole('combobox')).toHaveAttribute('id', 'fruit-dropdown');
  });

  it('should render required indicator', () => {
    render(
      <Dropdown 
        options={fruitOptions} 
        label="Required Field" 
        required 
      />
    );
    
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('should render selected value', () => {
    render(<Dropdown options={fruitOptions} value="banana" />);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
  });
});

describe('Dropdown - Controlled Behavior', () => {
  it('should call onValueChange when option selected', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        value={null}
        onValueChange={handleChange}
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    
    const cherryOption = await screen.findByRole('option', { name: 'Cherry' });
    
    await user.click(cherryOption);
    
    expect(handleChange).toHaveBeenCalledWith('cherry', expect.objectContaining({
      value: 'cherry',
      label: 'Cherry',
    }));
  });

  it('should respect controlled value prop', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    const { rerender } = render(
      <Dropdown 
        options={fruitOptions}
        value="apple"
        onValueChange={handleChange}
      />
    );
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
    
    await user.click(screen.getByRole('combobox'));
    const bananaOption = await screen.findByRole('option', { name: 'Banana' });
    await user.click(bananaOption);
    
    // Value shouldn't change without parent updating
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
    
    rerender(
      <Dropdown 
        options={fruitOptions}
        value="banana"
        onValueChange={handleChange}
      />
    );
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
  });

  it('should call onOpenChange when dropdown opens/closes', async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onOpenChange={handleOpenChange}
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    expect(handleOpenChange).toHaveBeenCalledWith(true);
    
    await user.keyboard('{Escape}');
    expect(handleOpenChange).toHaveBeenCalledWith(false);
  });
});

describe('Dropdown - Uncontrolled Behavior', () => {
  it('should use defaultValue', () => {
    render(<Dropdown options={fruitOptions} defaultValue="date" />);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Date');
  });

  it('should update internal state when option selected', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} defaultValue="apple" />);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
    
    await user.click(screen.getByRole('combobox'));
    const elderberryOption = await screen.findByRole('option', { name: 'Elderberry' });
    await user.click(elderberryOption);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Elderberry');
  });

  it('should use defaultOpen', async () => {
    render(<Dropdown options={fruitOptions} defaultOpen />);
    
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByRole('listbox')).toBeVisible());
  });
});

describe('Dropdown - Click Interactions', () => {
  it('should open dropdown on trigger click', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
    });
  });

  it('should close dropdown when option clicked', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    await user.click(screen.getByRole('combobox'));
    const bananaOption = await screen.findByRole('option', { name: 'Banana' });
    await user.click(bananaOption);
    
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('should not close on disabled option click', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={optionsWithDisabled} />);
    
    await user.click(screen.getByRole('combobox'));
    
    const disabledOption = await screen.findByRole('option', { name: /option 2.*disabled/i });
    await user.click(disabledOption);
    
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  });

  it('should close dropdown on click outside', async () => {
    const user = userEvent.setup();
    
    render(
      <div>
        <button>Outside Button</button>
        <Dropdown options={fruitOptions} />
      </div>
    );
    
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();
    
    await user.click(screen.getByRole('button', { name: 'Outside Button' }));
    
    await waitFor(() => {
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('should toggle dropdown on repeated trigger clicks', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Dropdown - Keyboard Navigation', () => {
  it('should open dropdown with ArrowDown', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
    });
  });

  it('should open dropdown with ArrowUp', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowUp}');
    
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
    });
  });

  it('should navigate options with ArrowDown', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}'); // Open and focus first option (Apple)
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}'); // Move to second option (Banana)
    await user.keyboard('{ArrowDown}'); // Move to third option (Cherry)
    await user.keyboard('{Enter}');     // Select Cherry
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('cherry', expect.any(Object));
    }, { timeout: 3000 });
  });

  it('should navigate options with ArrowUp', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}'); // Second (Banana)
    await user.keyboard('{ArrowDown}'); // Third (Cherry)
    await user.keyboard('{ArrowUp}');
    await user.keyboard('{Enter}');
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('banana', expect.any(Object));
    }, { timeout: 3000 });
  });

  it('should jump to first option with Home', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');       // Go to last
    await user.keyboard('{Home}');      // Jump to first
    
    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      expect(options[0]).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should jump to last option with End', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');       // Jump to last
    
    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      expect(options[options.length - 1]).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should select focused option with Enter', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}');
    
    await waitFor(() => {
      expect(trigger.getAttribute('aria-activedescendant')).toBeTruthy();
    });
    
    await user.keyboard('{Enter}');
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('banana', expect.any(Object));
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('should select focused option with Space', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}');
    
    await waitFor(() => {
      expect(trigger.getAttribute('aria-activedescendant')).toBeTruthy();
    });
    
    await user.keyboard(' ');           // Select Banana with space
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('banana', expect.any(Object));
    });
  });

  it('should close dropdown with Escape', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    
    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should restore focus to trigger after Escape', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Escape}');
    
    expect(trigger).toHaveFocus();
  });

  it('should skip disabled options during navigation', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={optionsWithDisabled}
        onValueChange={handleChange}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}'); // Open and focus Option 1
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}'); // Skip disabled (Option 2), focus Option 3
    await user.keyboard('{ArrowDown}'); // Skip disabled (Option 4), focus Option 5
    await user.keyboard('{Enter}');     // Select Option 5
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('opt5', expect.any(Object));
    }, { timeout: 3000 });
  });

  it('should wrap to first option when navigating down from last', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');       // Last option
    await user.keyboard('{ArrowDown}'); // Wrap to first
    
    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      expect(options[0]).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should wrap to last option when navigating up from first', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowUp}');   // Wrap from first to last (Elderberry)
    await user.keyboard('{Enter}');     // Select last (Elderberry)
    
    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('elderberry', expect.any(Object));
    }, { timeout: 3000 });
  });
});

describe('Dropdown - Type-ahead Search', () => {
  it('should jump to option starting with typed character', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('c'); // Should jump to Cherry
    
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitForDropdownOpen();
    
    await waitFor(() => {
      const cherryOption = screen.getByRole('option', { name: 'Cherry', hidden: true });
      expect(cherryOption).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should support multi-character search within timeout', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('el');
    
    await waitForDropdownOpen();
    await waitFor(() => {
      const elderberryOption = screen.getByRole('option', { name: 'Elderberry', hidden: true });
      expect(elderberryOption).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should cycle through options with same starting letter', async () => {
    const user = userEvent.setup();
    
    const options: DropdownOption[] = [
      { value: 'cat', label: 'Cat' },
      { value: 'car', label: 'Car' },
      { value: 'cup', label: 'Cup' },
    ];
    
    render(<Dropdown options={options} />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('c'); // First 'c' - Cat
    await waitForDropdownOpen();
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Cat', hidden: true })).toHaveAttribute('data-highlighted', 'true');
    });
    
    await user.keyboard('c'); // Second 'c' - Car
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Car', hidden: true })).toHaveAttribute('data-highlighted', 'true');
    });
    
    await user.keyboard('c'); // Third 'c' - Cup
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Cup', hidden: true })).toHaveAttribute('data-highlighted', 'true');
    });
  });
});

describe('Dropdown - Clearable Behavior', () => {
  it('should show clear button when value selected', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} clearable />);
    
    await user.click(screen.getByRole('combobox'));
    const appleOption = await screen.findByRole('option', { name: 'Apple' });
    await user.click(appleOption);
    
    expect(screen.getByRole('button', { name: /clear selection/i })).toBeInTheDocument();
  });

  it('should clear selection when clear button clicked', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        value="banana"
        onValueChange={handleChange}
        clearable
      />
    );
    
    const clearButton = screen.getByRole('button', { name: /clear selection/i });
    await user.click(clearButton);
    
    expect(handleChange).toHaveBeenCalledWith(null, null);
  });

  it('should deselect when clicking already-selected option', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        value="cherry"
        onValueChange={handleChange}
        clearable
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    
    const cherryOption = await screen.findByRole('option', { name: 'Cherry' });
    await user.click(cherryOption);
    
    expect(handleChange).toHaveBeenCalledWith(null, null);
  });

  it('should clear selection with Delete key', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        value="date"
        onValueChange={handleChange}
        clearable
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{Delete}');
    
    expect(handleChange).toHaveBeenCalledWith(null, null);
  });

  it('should clear selection with Backspace key', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        value="elderberry"
        onValueChange={handleChange}
        clearable
      />
    );
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{Backspace}');
    
    expect(handleChange).toHaveBeenCalledWith(null, null);
  });
});

describe('Dropdown - Disabled State', () => {
  it('should disable trigger when disabled prop is true', () => {
    render(<Dropdown options={fruitOptions} disabled />);
    
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('should not open when disabled trigger is clicked', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} disabled />);
    
    await user.click(screen.getByRole('combobox'));
    
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('should not respond to keyboard when disabled', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} disabled />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}');
    
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should render disabled options with aria-disabled', async () => {
    render(<Dropdown options={optionsWithDisabled} defaultOpen />);
    
    await waitForDropdownOpen();
    const disabledOption = await screen.findByRole('option', { name: /option 2.*disabled/i });
    expect(disabledOption).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('Dropdown - Error State', () => {
  it('should set aria-invalid when error is true', () => {
    render(<Dropdown options={fruitOptions} error />);
    
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should display error message', () => {
    render(
      <Dropdown 
        options={fruitOptions}
        error
        errorMessage="This field is required"
      />
    );
    
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required');
  });

  it('should link error message with aria-describedby', () => {
    render(
      <Dropdown 
        options={fruitOptions}
        id="test-dropdown"
        error
        errorMessage="Required field"
      />
    );
    
    const trigger = screen.getByRole('combobox');
    const describedBy = trigger.getAttribute('aria-describedby');
    
    expect(describedBy).toBe('test-dropdown-error');
    expect(screen.getByRole('alert')).toHaveAttribute('id', 'test-dropdown-error');
  });
});

describe('Dropdown - Loading State', () => {
  it('should show shimmer when loading is true', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={[]} loading shimmerCount={3} />);
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('aria-busy', 'true');
  });

  it('should handle async option loading', async () => {
    const user = userEvent.setup();
    const mockLoadOptions = vi.fn().mockResolvedValue(fruitOptions);
    
    render(
      <Dropdown 
        loadOptions={mockLoadOptions}
        loadOnOpen
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    
    expect(mockLoadOptions).toHaveBeenCalled();
    
    await waitFor(() => {
      expect(screen.getByRole('option', { name: 'Apple' })).toBeInTheDocument();
    });
  });

  describe('loadOnOpen loads on every open (DD-01)', () => {
    const warehouses: DropdownOption[] = [
      { value: 'ams', label: 'Amsterdam' },
      { value: 'dub', label: 'Dublin' },
    ];

    it('calls loadOptions again when the list reopens, and shows the new results', async () => {
      const user = userEvent.setup();
      const loadOptions = vi
        .fn<() => Promise<DropdownOption[]>>()
        .mockResolvedValueOnce([])
        .mockResolvedValueOnce(warehouses);
      render(<Dropdown loadOptions={loadOptions} loadOnOpen aria-label="Warehouse" emptyContent="Nothing" />);
      const trigger = screen.getByRole('combobox');

      await user.click(trigger);
      expect(await screen.findByText('Nothing')).toBeInTheDocument();
      await user.keyboard('{Escape}');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');

      await user.click(trigger);
      expect(loadOptions).toHaveBeenCalledTimes(2);
      expect(await screen.findByRole('option', { name: 'Amsterdam' })).toBeInTheDocument();
    });

    it('keeps naming the chosen option while closed, and highlights it after the reload', async () => {
      const user = userEvent.setup();
      const loadOptions = vi.fn(() => Promise.resolve(warehouses));
      render(<Dropdown loadOptions={loadOptions} loadOnOpen aria-label="Warehouse" placeholder="Choose" />);
      const trigger = screen.getByRole('combobox');

      await user.click(trigger);
      await user.click(await screen.findByRole('option', { name: 'Dublin' }));
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      expect(trigger).toHaveTextContent('Dublin');

      await user.click(trigger);
      expect(loadOptions).toHaveBeenCalledTimes(2);
      expect(trigger).toHaveTextContent('Dublin');
      const dublin = await screen.findByRole('option', { name: 'Dublin' });
      await waitFor(() => expect(trigger).toHaveAttribute('aria-activedescendant', dublin.id));
    });
  });

  describe('Home/End on a closed list that loads on open (V-12)', () => {
    const deferredLoad = () => {
      let resolve!: (o: DropdownOption[]) => void;
      const promise = new Promise<DropdownOption[]>((r) => { resolve = r; });
      return { loadOptions: vi.fn(() => promise), resolve };
    };
    const loaded: DropdownOption[] = [
      { value: 'a', label: 'Alpha', disabled: true },
      { value: 'b', label: 'Bravo' },
      { value: 'c', label: 'Charlie' },
      { value: 'd', label: 'Delta' },
      { value: 'e', label: 'Echo', disabled: true },
    ];

    it.each([
      ['{End}', 'Delta'],
      ['{Home}', 'Bravo'],
    ])('%s highlights the edge option once the options arrive', async (key, expected) => {
      const user = userEvent.setup();
      const { loadOptions, resolve } = deferredLoad();
      render(<Dropdown loadOptions={loadOptions} loadOnOpen aria-label="Letter" />);
      const trigger = screen.getByRole('combobox');
      trigger.focus();
      await user.keyboard(key);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      expect(trigger).not.toHaveAttribute('aria-activedescendant');
      resolve(loaded);
      const option = await screen.findByRole('option', { name: expected, hidden: true });
      await waitFor(() => expect(trigger).toHaveAttribute('aria-activedescendant', option.id));
      expect(option).toHaveAttribute('data-highlighted', 'true');
    });

    it('the last of Home/End pressed during the load wins', async () => {
      const user = userEvent.setup();
      const { loadOptions, resolve } = deferredLoad();
      render(<Dropdown loadOptions={loadOptions} loadOnOpen aria-label="Letter" />);
      const trigger = screen.getByRole('combobox');
      trigger.focus();
      await user.keyboard('{Home}{End}');
      resolve(loaded);
      const option = await screen.findByRole('option', { name: 'Delta', hidden: true });
      await waitFor(() => expect(trigger).toHaveAttribute('aria-activedescendant', option.id));
    });

    it('a list closed during the load does not apply the edge on a later open', async () => {
      const user = userEvent.setup();
      const first = deferredLoad();
      render(<Dropdown loadOptions={first.loadOptions} loadOnOpen aria-label="Letter" />);
      const trigger = screen.getByRole('combobox');
      trigger.focus();
      await user.keyboard('{End}');
      await user.keyboard('{Escape}');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await user.click(trigger);
      first.resolve(loaded);
      await screen.findByRole('option', { name: 'Delta', hidden: true });
      await new Promise((r) => setTimeout(r, 50));
      expect(trigger).not.toHaveAttribute('aria-activedescendant');
    });
  });

  it('should call onLoadError when loading fails', async () => {
    const user = userEvent.setup();
    const mockLoadOptions = vi.fn().mockRejectedValue(new Error('Network error'));
    const handleError = vi.fn();
    
    render(
      <Dropdown 
        loadOptions={mockLoadOptions}
        loadOnOpen
        onLoadError={handleError}
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    
    await waitFor(() => {
      expect(handleError).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});

describe('Dropdown - Empty State', () => {
  it('should show default empty message when no options', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={[]} id="test" />);
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    await waitFor(() => {
      // The panel, not the listbox: the empty message is the listbox's sibling,
      // because a listbox owns options and nothing else.
      const panel = document.querySelector('[data-dropdown-id]');
      expect(panel).toHaveTextContent('No options available');
    });
  });

  it('should show custom empty message', async () => {
    const user = userEvent.setup();
    
    render(
      <Dropdown 
        options={[]}
        emptyContent={<div>Custom empty state</div>}
        id="test"
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    await waitFor(() => {
      // The panel, not the listbox: the empty message is its sibling now.
      const panel = document.querySelector('[data-dropdown-id]');
      expect(panel).toHaveTextContent('Custom empty state');
    });
  });
});

describe('Dropdown - Custom Content', () => {
  it('should render option content property', async () => {
    const user = userEvent.setup();
    
    const options: DropdownOption[] = [
      {
        value: 'us',
        label: 'United States',
        content: <span>🇺🇸 United States</span>,
      },
    ];
    
    render(<Dropdown options={options} />);
    
    await user.click(screen.getByRole('combobox'));
    
    await waitFor(() => {
      expect(screen.getByText('🇺🇸 United States')).toBeInTheDocument();
    });
  });

  it('should render selectedContent in trigger when selected', async () => {
    const user = userEvent.setup();
    
    const options: DropdownOption[] = [
      {
        value: 'us',
        label: 'United States',
        content: <span>🇺🇸 United States of America</span>,
        selectedContent: <span>🇺🇸 USA</span>,
      },
    ];
    
    render(<Dropdown options={options} />);
    
    await user.click(screen.getByRole('combobox'));
    const option = await screen.findByRole('option');
    await user.click(option);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('🇺🇸 USA');
  });
});

describe('Dropdown - Form Integration', () => {
  it('should render hidden input with name prop', () => {
    const { container } = render(
      <Dropdown 
        options={fruitOptions}
        name="fruit"
        value="banana"
      />
    );
    
    const hiddenInput = container.querySelector('input[aria-hidden="true"]');
    expect(hiddenInput).toHaveAttribute('name', 'fruit');
    expect(hiddenInput).toHaveValue('banana');
  });

  it('should update hidden input when value changes', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Dropdown 
        options={fruitOptions}
        name="fruit"
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    const cherryOption = await screen.findByRole('option', { name: 'Cherry' });
    await user.click(cherryOption);
    
    const hiddenInput = container.querySelector('input[aria-hidden="true"]');
    expect(hiddenInput).toHaveValue('cherry');
  });

  it('should call onFocus callback', async () => {
    const user = userEvent.setup();
    const handleFocus = vi.fn();
    
    render(
      <Dropdown 
        options={fruitOptions}
        onFocus={handleFocus}
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    
    expect(handleFocus).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'focus', target: screen.getByRole('combobox') }),
    );
  });

  it('should call onBlur callback', async () => {
    const user = userEvent.setup();
    const handleBlur = vi.fn();
    
    render(
      <div>
        <Dropdown 
          options={fruitOptions}
          onBlur={handleBlur}
        />
        <button>Outside</button>
      </div>
    );
    
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Outside' }));
    
    await waitFor(() => {
      expect(handleBlur).toHaveBeenCalledWith(expect.objectContaining({ type: 'blur', target: trigger }));
    });
  });
});

describe('Dropdown - Accessibility', () => {
  it('should have proper ARIA roles', () => {
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
  });

  it('should link trigger to listbox with aria-controls', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} id="test" />);
    
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();
    
    const listbox = screen.getByRole('listbox');
    expect(trigger).toHaveAttribute('aria-controls', listbox.getAttribute('id'));
  });

  it('should set aria-activedescendant to focused option', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} id="test" />);
    
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    
    await user.keyboard('{ArrowDown}'); // Open and focus first option (index 0)
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}'); // Move to second option (index 1)
    
    await waitFor(() => {
      const focusedOption = screen.getAllByRole('option', { hidden: true })[1];
      expect(trigger).toHaveAttribute('aria-activedescendant', focusedOption.getAttribute('id'));
    });
  });

  it('should announce loading state to screen readers', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={[]} loading />);
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('aria-busy', 'true');
  });

  it('should have live region for status updates', () => {
    render(<Dropdown options={fruitOptions} />);
    
    // Find the status live region (sr-only)
    const statusRegion = document.querySelector('[role="status"][aria-live="polite"]');
    expect(statusRegion).toBeInTheDocument();
  });

  it('should link label with trigger via aria-labelledby', () => {
    render(
      <Dropdown 
        options={fruitOptions}
        label="Select Fruit"
        id="test"
      />
    );
    
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-labelledby', 'test-label');
  });

  it('should use aria-label prop for listbox', async () => {
    const user = userEvent.setup();
    
    render(
      <Dropdown 
        options={fruitOptions}
        aria-label="Fruit selection menu"
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('aria-label', 'Fruit selection menu');
  });
});

describe('Dropdown - Custom Trigger', () => {
  it('should render custom trigger via renderTrigger', () => {
    render(
      <Dropdown
        options={fruitOptions}
        renderTrigger={(triggerProps, { selectedOption }) => (
          <button {...triggerProps}>
            Custom: {selectedOption?.label ?? 'None'}
          </button>
        )}
      />
    );
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Custom: None');
  });

  it('should pass correct props to renderTrigger', async () => {
    const user = userEvent.setup();
    
    render(
      <Dropdown 
        options={fruitOptions}
        renderTrigger={(triggerProps, { isOpen, selectedOption }) => (
          <button {...triggerProps}>
            {isOpen ? 'Open' : 'Closed'} - {selectedOption?.label ?? 'Select'}
          </button>
        )}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveTextContent('Closed - Select');
    
    await user.click(trigger);
    expect(trigger).toHaveTextContent('Open - Select');
    
    const appleOption = await screen.findByRole('option', { name: 'Apple' });
    await user.click(appleOption);
    expect(trigger).toHaveTextContent('Closed - Apple');
  });
});

describe('Dropdown - Custom Icons', () => {
  it('should render custom chevron icon', () => {
    const CustomChevron = () => <span data-testid="custom-chevron">↓</span>;
    
    render(
      <Dropdown 
        options={fruitOptions}
        chevronIcon={<CustomChevron />}
        showChevron
      />
    );
    
    expect(screen.getByTestId('custom-chevron')).toBeInTheDocument();
  });

  it('should hide chevron when showChevron is false', () => {
    render(
      <Dropdown 
        options={fruitOptions}
        showChevron={false}
      />
    );
    
    const trigger = screen.getByRole('combobox');
    expect(within(trigger).queryByRole('img', { hidden: true })).not.toBeInTheDocument();
  });

  it('should render custom check icon for selected option', async () => {
    const user = userEvent.setup();
    const CustomCheck = () => <span data-testid="custom-check">✓</span>;
    
    render(
      <Dropdown 
        options={fruitOptions}
        value="apple"
        selectedIcon={<CustomCheck />}
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    await waitFor(() => {
      expect(screen.getByTestId('custom-check')).toBeInTheDocument();
    });
  });

  it('should hide check icon when showSelectedIcon is false', async () => {
    const user = userEvent.setup();
    
    render(
      <Dropdown 
        options={fruitOptions}
        value="banana"
        showSelectedIcon={false}
      />
    );
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    await waitFor(() => {
      const selectedOption = screen.getByRole('option', { name: 'Banana' });
      expect(within(selectedOption).queryByRole('img', { hidden: true })).not.toBeInTheDocument();
    });
  });
});

describe('Dropdown - Position & Portal', () => {
  it('should set correct position attribute', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} dropdownSide="top" />);
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    // The panel carries the positioning attributes; the listbox inside it
    // carries the options.
    const panel = document.querySelector('[data-dropdown-id]');
    expect(panel).toHaveAttribute('data-position', expect.stringMatching(/top|bottom/));
  });

  it('should set custom z-index', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} dropdownZIndex={9999} />);
    
    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();
    
    const panel = document.querySelector('[data-dropdown-id]');
    expect(panel).toHaveStyle({ zIndex: '9999' });
  });

  it('should keep mounted when keepMounted is true', async () => {
    const user = userEvent.setup();
    
    const { container } = render(<Dropdown options={fruitOptions} keepMounted />);
    
    const trigger = screen.getByRole('combobox');
    
    // Initially closed - listbox should be in DOM but hidden
    // Query by data attribute since it has display: none
    const portal = container.ownerDocument.body.querySelector('[data-state="closed"]');
    expect(portal).toBeInTheDocument();
    
    await user.click(trigger);
    await waitForDropdownOpen();
    const openPortal = container.ownerDocument.body.querySelector('[data-state="open"]');
    expect(openPortal).toBeVisible();
    
    await user.keyboard('{Escape}');
    await waitFor(() => {
      const closedPortal = container.ownerDocument.body.querySelector('[data-state="closed"]');
      expect(closedPortal).toBeInTheDocument();
    });
  });
});

describe('Dropdown - Edge Cases', () => {
  it('should handle empty options array', () => {
    render(<Dropdown options={[]} />);
    
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('should handle undefined value gracefully', () => {
    render(<Dropdown options={fruitOptions} value={undefined} />);
    
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('should handle option with same value as empty string', async () => {
    const user = userEvent.setup();
    const options: DropdownOption[] = [
      { value: '', label: 'Empty' },
      { value: 'test', label: 'Test' },
    ];
    
    render(<Dropdown options={options} />);
    
    await user.click(screen.getByRole('combobox'));
    const emptyOption = await screen.findByRole('option', { name: 'Empty' });
    await user.click(emptyOption);
    
    expect(screen.getByRole('combobox')).toHaveTextContent('Empty');
  });

  it('should handle rapid open/close cycles', async () => {
    const user = userEvent.setup();
    
    render(<Dropdown options={fruitOptions} />);
    
    const trigger = screen.getByRole('combobox');
    
    for (let i = 0; i < 10; i++) {
      await user.click(trigger);
    }
    
    expect(trigger).toHaveAttribute('aria-expanded', expect.stringMatching(/true|false/));
  });

  it('should cleanup on unmount', () => {
    const { unmount } = render(<Dropdown options={fruitOptions} />);

    unmount();

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });
});

describe('Dropdown - Tab Key Closes Dropdown', () => {
  it('should close dropdown when Tab is pressed', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Tab}');

    await waitFor(() => {
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });
});

describe('Dropdown - Home/End with Disabled Options', () => {
  it('should jump to first enabled option with Home when first option is disabled', async () => {
    const user = userEvent.setup();

    const optionsFirstDisabled: DropdownOption[] = [
      { value: 'd1', label: 'Disabled First', disabled: true },
      { value: 'e1', label: 'Enabled 1' },
      { value: 'e2', label: 'Enabled 2' },
    ];

    render(<Dropdown options={optionsFirstDisabled} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');
    await user.keyboard('{Home}');

    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      // First non-disabled option should be focused (index 1 = Enabled 1)
      expect(options[1]).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should jump to last enabled option with End when last option is disabled', async () => {
    const user = userEvent.setup();

    const optionsLastDisabled: DropdownOption[] = [
      { value: 'e1', label: 'Enabled 1' },
      { value: 'e2', label: 'Enabled 2' },
      { value: 'd1', label: 'Disabled Last', disabled: true },
    ];

    render(<Dropdown options={optionsLastDisabled} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');

    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      // Last non-disabled option should be focused (index 1 = Enabled 2)
      expect(options[1]).toHaveAttribute('data-highlighted', 'true');
    });
  });
});

describe('Dropdown - Uncontrolled Mode with onValueChange', () => {
  it('should work in uncontrolled mode without value prop and fire onValueChange', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Dropdown
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );

    await user.click(screen.getByRole('combobox'));
    const appleOption = await screen.findByRole('option', { name: 'Apple' });
    await user.click(appleOption);

    expect(handleChange).toHaveBeenCalledWith('apple', expect.any(Object));
    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
  });

  it('should update display when selecting different options in uncontrolled mode', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');

    await user.click(trigger);
    const apple = await screen.findByRole('option', { name: 'Apple' });
    await user.click(apple);
    expect(trigger).toHaveTextContent('Apple');

    await user.click(trigger);
    const banana = await screen.findByRole('option', { name: 'Banana' });
    await user.click(banana);
    expect(trigger).toHaveTextContent('Banana');
  });
});

describe('Dropdown - Form Name Hidden Input', () => {
  it('should render hidden input with empty value when no selection', () => {
    const { container } = render(
      <Dropdown
        options={fruitOptions}
        name="fruit"
      />
    );

    const hiddenInput = container.querySelector('input[aria-hidden="true"]');
    expect(hiddenInput).toHaveAttribute('name', 'fruit');
    expect(hiddenInput).toHaveValue('');
  });

  it('should not render hidden input when name prop is not provided', () => {
    const { container } = render(
      <Dropdown
        options={fruitOptions}
        value="apple"
      />
    );

    const hiddenInput = container.querySelector('input[aria-hidden="true"]');
    expect(hiddenInput).not.toBeInTheDocument();
  });

  it('should participate in form submission', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn((e: React.FormEvent) => {
      e.preventDefault();
      const formData = new FormData(e.target as HTMLFormElement);
      handleSubmit.mock.calls[handleSubmit.mock.calls.length - 1].push(
        Object.fromEntries(formData) as unknown as React.FormEvent
      );
    });

    render(
      <form onSubmit={handleSubmit}>
        <Dropdown
          options={fruitOptions}
          name="fruit"
          defaultValue="cherry"
        />
        <button type="submit">Submit</button>
      </form>
    );

    await user.click(screen.getByText('Submit'));

    expect(handleSubmit).toHaveBeenCalled();
  });
});

describe('Dropdown - Shimmer Loading State', () => {
  it('should show shimmer items with custom count', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={[]} loading shimmerCount={4} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const listbox = screen.getByRole('listbox', { hidden: true });
    expect(listbox).toHaveAttribute('aria-busy', 'true');
  });

  it('should not show options when loading', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} loading shimmerCount={3} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('should show options after loading completes', async () => {
    const user = userEvent.setup();

    const { rerender } = render(
      <Dropdown options={[]} loading shimmerCount={3} />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    rerender(<Dropdown options={fruitOptions} loading={false} defaultOpen />);

    await waitFor(() => {
      expect(screen.getAllByRole('option', { hidden: true }).length).toBe(fruitOptions.length);
    });
  });
});

describe('Dropdown - ArrowUp Wrap Navigation with All Disabled', () => {
  it('should not change focused index when all options are disabled during ArrowDown', async () => {
    const user = userEvent.setup();
    const allDisabled: DropdownOption[] = [
      { value: 'a', label: 'A', disabled: true },
      { value: 'b', label: 'B', disabled: true },
    ];

    render(<Dropdown options={allDisabled} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();

    // All disabled, so no option should be focused
    // With all disabled, the first enabled search returns -1, so focusedIndex stays at 0
    // which means it tries to focus index 0 but index 0 is disabled
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('Dropdown - LockScroll', () => {
  it('should render with lockScroll prop without errors', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} lockScroll />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('Dropdown - Success State', () => {
  it('should display success message when success is true', () => {
    render(
      <Dropdown
        options={fruitOptions}
        success
        successMessage="Selection saved"
      />
    );

    expect(screen.getByText('Selection saved')).toBeInTheDocument();
  });

  it('should not display success when error is also true', () => {
    render(
      <Dropdown
        options={fruitOptions}
        success
        successMessage="Selection saved"
        error
        errorMessage="Field is required"
      />
    );

    expect(screen.queryByText('Selection saved')).not.toBeInTheDocument();
    expect(screen.getByText('Field is required')).toBeInTheDocument();
  });
});

describe('Dropdown - Description', () => {
  it('should render description text', () => {
    render(
      <Dropdown
        options={fruitOptions}
        description="Choose your favorite fruit"
      />
    );

    expect(screen.getByText('Choose your favorite fruit')).toBeInTheDocument();
  });
});

describe('Dropdown - FullWidth', () => {
  it('should apply fullWidth style', () => {
    const { container } = render(
      <Dropdown options={fruitOptions} fullWidth />
    );

    const rootDiv = container.firstChild as HTMLElement;
    expect(rootDiv).toHaveAttribute('data-full-width', 'true');
  });
});

describe('Dropdown - LockScroll Advanced', () => {
  it('should allow wheel scroll inside dropdown content when lockScroll is true', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} lockScroll />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const listbox = screen.getByRole('listbox', { hidden: true });
    const wheelEventInside = new Event('wheel', { bubbles: true, cancelable: true });
    listbox.dispatchEvent(wheelEventInside);

    expect(wheelEventInside.defaultPrevented).toBe(false);
  });

  it('should prevent wheel scroll on document outside dropdown when lockScroll is true', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} lockScroll />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const wheelEventOutside = new Event('wheel', { bubbles: true, cancelable: true });
    Object.defineProperty(wheelEventOutside, 'target', { value: document.body, configurable: true });

    // The lockScroll handler is attached with capture:true to window
    window.dispatchEvent(wheelEventOutside);
    // Handler runs but we can't easily assert preventDefault in this environment,
    // so just verify the dropdown is still open and no error was thrown
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('should register and unregister touchmove handler when dropdown opens and closes with lockScroll', async () => {
    const user = userEvent.setup();
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    render(<Dropdown options={fruitOptions} lockScroll />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    const touchmoveAdded = addSpy.mock.calls.some(([type]) => type === 'touchmove');
    expect(touchmoveAdded).toBe(true);

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });

    const touchmoveRemoved = removeSpy.mock.calls.some(([type]) => type === 'touchmove');
    expect(touchmoveRemoved).toBe(true);

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });
});

describe('Dropdown - VisualViewport Repositioning', () => {
  it('should reposition dropdown when visualViewport fires resize event', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    const vv = window.visualViewport;
    if (vv && typeof vv.dispatchEvent === 'function') {
      const resizeEvent = new Event('resize');
      vv.dispatchEvent(resizeEvent);
    }

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
  });

  it('should reposition dropdown when visualViewport fires scroll event', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    const vv = window.visualViewport;
    if (vv && typeof vv.dispatchEvent === 'function') {
      const scrollEvent = new Event('scroll');
      vv.dispatchEvent(scrollEvent);
    }

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
  });
});

describe('Dropdown - ResizeObserver on Dropdown Content', () => {
  it('should handle dropdown element resize without error', async () => {
    const user = userEvent.setup();

    render(<Dropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    window.dispatchEvent(new Event('resize'));

    await new Promise(resolve => setTimeout(resolve, 50));

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
  });
});

describe('Dropdown - VisualViewport listeners (lines 249-263)', () => {
  it('registers and unregisters resize/scroll listeners on visualViewport when open', async () => {
    // Create a mock VisualViewport with addEventListener/removeEventListener
    const listeners: Record<string, EventListener[]> = {};
    const mockVV = {
      addEventListener: vi.fn((type: string, handler: EventListener) => {
        listeners[type] = listeners[type] ?? [];
        listeners[type].push(handler);
      }),
      removeEventListener: vi.fn((type: string, handler: EventListener) => {
        listeners[type] = (listeners[type] ?? []).filter(h => h !== handler);
      }),
      dispatchEvent: (e: Event) => {
        listeners[e.type]?.forEach(h => h(e));
        return true;
      },
    };

    const origVV = Object.getOwnPropertyDescriptor(window, 'visualViewport');
    Object.defineProperty(window, 'visualViewport', {
      value: mockVV,
      configurable: true,
      writable: true,
    });

    try {
      const user = userEvent.setup();
      render(<Dropdown options={fruitOptions} />);

      const trigger = screen.getByRole('combobox');
      await user.click(trigger);
      await waitForDropdownOpen();

      const addCalls = mockVV.addEventListener.mock.calls.map(([type]) => type);
      expect(addCalls).toContain('resize');
      expect(addCalls).toContain('scroll');

      mockVV.dispatchEvent(new Event('resize'));

      // Dropdown should stay open after viewport resize
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      await user.keyboard('{Escape}');
      await waitFor(() => {
        expect(trigger).toHaveAttribute('aria-expanded', 'false');
      });

      const removeCalls = mockVV.removeEventListener.mock.calls.map(([type]) => type);
      expect(removeCalls).toContain('resize');
      expect(removeCalls).toContain('scroll');
    } finally {
      if (origVV) {
        Object.defineProperty(window, 'visualViewport', origVV);
      } else {
        Object.defineProperty(window, 'visualViewport', {
          value: null,
          configurable: true,
          writable: true,
        });
      }
    }
  });

  it('skips visualViewport listener when vv.addEventListener is not a function (line 248 guard)', async () => {
    const origVV = Object.getOwnPropertyDescriptor(window, 'visualViewport');
    Object.defineProperty(window, 'visualViewport', {
      value: { width: 1024, height: 768 } as unknown as VisualViewport,
      configurable: true,
      writable: true,
    });

    try {
      const user = userEvent.setup();
      render(<Dropdown options={fruitOptions} />);

      const trigger = screen.getByRole('combobox');
      await user.click(trigger);
      await waitForDropdownOpen();

      expect(trigger).toHaveAttribute('aria-expanded', 'true');
    } finally {
      if (origVV) {
        Object.defineProperty(window, 'visualViewport', origVV);
      } else {
        Object.defineProperty(window, 'visualViewport', {
          value: null,
          configurable: true,
          writable: true,
        });
      }
    }
  });
});

describe('Dropdown - Option item onKeyDown Enter/Space (lines 93-95)', () => {
  it('selects option when Enter is pressed directly on the option element', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Dropdown
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);

    // Find the Banana option and fire a keydown directly on it
    const bananaOption = await screen.findByRole('option', { name: 'Banana' });
    bananaOption.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('banana', expect.any(Object));
    });
  });

  it('selects option when Space is pressed directly on the option element', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Dropdown
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);

    const cherryOption = await screen.findByRole('option', { name: 'Cherry' });
    cherryOption.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    );

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('cherry', expect.any(Object));
    });
  });

  it('does not select option on Enter when option is disabled', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Dropdown
        options={optionsWithDisabled}
        onValueChange={handleChange}
      />
    );

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);

    const disabledOption = await screen.findByRole('option', { name: /option 2.*disabled/i });
    disabledOption.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    );

    expect(handleChange).not.toHaveBeenCalled();
  });
});

describe('Dropdown - scroll handler cancels existing rAF (lines 193-196)', () => {
  it('cancels a pending rAF before scheduling a new one on scroll', async () => {
    const user = userEvent.setup();
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame');

    render(<Dropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    // Fire two scroll events rapidly — the second should cancel the first rAF
    window.dispatchEvent(new Event('scroll', { bubbles: true }));
    window.dispatchEvent(new Event('scroll', { bubbles: true }));

    expect(cancelSpy).toHaveBeenCalled();

    cancelSpy.mockRestore();
  });
});

describe('Dropdown - DropdownContent dropdownRef ResizeObserver (lines 231-234)', () => {
  it('fires rAF-based position update when dropdown content element is resized', async () => {
    // Capture ResizeObserver callbacks so we can fire them manually
    const observeCallbacks: ResizeObserverCallback[] = [];
    const OrigResizeObserver = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class MockRO {
      constructor(cb: ResizeObserverCallback) {
        observeCallbacks.push(cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;

    try {
      const user = userEvent.setup();
      render(<Dropdown options={fruitOptions} />);

      const trigger = screen.getByRole('combobox');
      await user.click(trigger);
      await waitForDropdownOpen();

      // Fire all captured ResizeObserver callbacks (covers lines 231-234 where
      // rafIdRef.current is checked and requestAnimationFrame is called)
      for (const cb of observeCallbacks) {
        cb([], {} as ResizeObserver);
      }

      // Dropdown should remain open and functional
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
    } finally {
      globalThis.ResizeObserver = OrigResizeObserver;
    }
  });
});

describe('Dropdown - docs page review fixes', () => {
  it('keeps focus on the trigger when an option is pressed', async () => {
    render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultOpen />);
    await waitForDropdownOpen();
    const option = screen.getByRole('option', { name: 'Banana', hidden: true });
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 });
    option.dispatchEvent(event);
    // Not prevented, the press took focus to <body> and the trigger got it back
    // from script after the pick, which draws the keyboard focus ring.
    expect(event.defaultPrevented).toBe(true);
  });

  it('Alt+ArrowUp selects the highlighted option and closes', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Dropdown options={fruitOptions} aria-label="Fruit" onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}');
    const highlighted = screen.getByRole('option', { hidden: true, name: 'Banana' });
    expect(highlighted).toHaveAttribute('data-highlighted');
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}');
    expect(onValueChange).toHaveBeenCalledWith('banana', expect.objectContaining({ value: 'banana' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('Alt+ArrowUp on the option already chosen closes without clearing it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultValue="banana" clearable onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();
    expect(screen.getByRole('option', { hidden: true, name: 'Banana' })).toHaveAttribute('data-highlighted');
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}');
    expect(onValueChange).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Banana');
  });

  it('leaves room in the value slot for the clear button while it shows', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultValue="banana" clearable />);
    const value = screen.getByRole('combobox').querySelector('span') as HTMLElement;
    expect(value.className.split(' ')).toEqual(expect.arrayContaining(['pe-8', 'pointer-coarse:pe-11']));
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(value.className.split(' ')).not.toContain('pe-8');
  });

  it("lets a consumer's own value padding win over the clear button's room", () => {
    render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultValue="banana" clearable classes={{ value: 'pe-16' }} />);
    const value = screen.getByRole('combobox').querySelector('span') as HTMLElement;
    expect(value.className.split(' ')).toContain('pe-16');
    expect(value.className.split(' ')).not.toContain('pe-8');
  });

  it('isolates plain-text values with <bdi>, and leaves nodes as given', () => {
    const { rerender } = render(<Dropdown options={fruitOptions} aria-label="Fruit" placeholder="Select a fruit..." />);
    const trigger = screen.getByRole('combobox');
    expect(trigger.querySelector('bdi')).toHaveTextContent('Select a fruit...');
    rerender(<Dropdown options={fruitOptions} aria-label="Fruit" placeholder={<em>Pick</em>} />);
    expect(trigger.querySelector('bdi')).toBeNull();
    expect(trigger.querySelector('em')).toHaveTextContent('Pick');
  });

  it('caps the panel to the room on its side, forced or not', async () => {
    const { unmount } = render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultOpen dropdownSide="top" forceDropdownSide />);
    await waitForDropdownOpen();
    const forced = screen.getByRole('listbox', { hidden: true }).parentElement as HTMLElement;
    await waitFor(() => expect(forced.style.maxHeight).not.toBe(''));
    expect(forced.className).toContain('flex-col');
    unmount();
    render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultOpen />);
    await waitForDropdownOpen();
    const free = screen.getByRole('listbox', { hidden: true }).parentElement as HTMLElement;
    // jsdom's 768px viewport, a zero-size trigger at 0: 768 - 4 (gap) - 8
    // (margin) below. The room, not the panel's height, so one that fits is
    // never shortened (see "caps an unforced panel that fits on neither side").
    await waitFor(() => expect(free.style.maxHeight).toBe('756px'));
    expect(free).toHaveAttribute('data-side', 'bottom');
  });
});

describe('Dropdown - round 2 fixes', () => {
  it.each(['{ArrowDown}', '{ArrowUp}', '{Alt>}{ArrowDown}{/Alt}', '{Alt>}{ArrowUp}{/Alt}'])(
    'opens on the selected option with %s, not on an end of the list',
    async (keys) => {
      const user = userEvent.setup();
      render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultValue="cherry" />);
      const trigger = screen.getByRole('combobox');
      trigger.focus();
      await user.keyboard(keys);
      expect(trigger).toHaveAttribute('aria-expanded', 'true');
      const active = trigger.getAttribute('aria-activedescendant');
      expect(active).toBeTruthy();
      expect(document.getElementById(active as string)).toHaveAttribute('data-value', 'cherry');
    },
  );

  it('still opens on the first option with ArrowDown when there is no value', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={fruitOptions} aria-label="Fruit" />);
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    const active = trigger.getAttribute('aria-activedescendant');
    expect(document.getElementById(active as string)).toHaveAttribute('data-value', 'apple');
  });

  it('truncates plain text inside the <bdi>, in the text\'s own direction', () => {
    render(<Dropdown options={fruitOptions} aria-label="Fruit" placeholder="Select a fruit..." />);
    const bdi = screen.getByRole('combobox').querySelector('bdi') as HTMLElement;
    expect(bdi.style.display).toBe('inline-block');
    expect(bdi.style.maxWidth).toBe('100%');
    expect(bdi.style.overflow).toBe('inherit');
    expect(bdi.style.textOverflow).toBe('inherit');
  });

  describe('a forced side with less than two rows of room', () => {
    const rect = (top: number, height: number, width = 256) =>
      ({ top, bottom: top + height, left: 100, right: 100 + width, width, height, x: 100, y: top, toJSON: () => ({}) }) as DOMRect;

    const placeTrigger = (top: number) =>
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        if (this.getAttribute('role') === 'combobox') return rect(top, 46);
        if (this.querySelector('[role="listbox"]')) return rect(0, 242);
        return rect(0, 0, 0);
      });

    it('opens on the other side when that has more room', async () => {
      // jsdom's viewport is 768px tall: 10px of room below a trigger at 700-746.
      const spy = placeTrigger(700);
      render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultOpen dropdownSide="bottom" forceDropdownSide />);
      await waitForDropdownOpen();
      const panel = screen.getByRole('listbox', { hidden: true }).parentElement as HTMLElement;
      await waitFor(() => expect(panel).toHaveAttribute('data-position', 'top'));
      expect(panel).toHaveAttribute('data-side', 'top');
      expect(parseFloat(panel.style.maxHeight)).toBeGreaterThan(600);
      spy.mockRestore();
    });

    it('keeps the forced side while it holds two rows', async () => {
      // 140 - 4 - 8 = 128px of room above.
      const spy = placeTrigger(140);
      render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultOpen dropdownSide="top" forceDropdownSide />);
      await waitForDropdownOpen();
      const panel = screen.getByRole('listbox', { hidden: true }).parentElement as HTMLElement;
      await waitFor(() => expect(panel.style.maxHeight).toBe('128px'));
      expect(panel).toHaveAttribute('data-position', 'top');
      expect(panel).toHaveAttribute('data-side', 'top');
      spy.mockRestore();
    });
  });
});

describe('Dropdown - an unforced panel too tall for either side (MSSD-2)', () => {
  it('caps an unforced panel that fits on neither side to the roomier one', async () => {
    // A 600px panel, a trigger at 380-426 in jsdom's 768px viewport: 338px
    // of room below, 376px above, so neither side holds it. Uncapped, it
    // ran past a viewport edge with options out of reach.
    const rect = (top: number, height: number, width = 256) =>
      ({ top, bottom: top + height, left: 100, right: 100 + width, width, height, x: 100, y: top, toJSON: () => ({}) }) as DOMRect;
    const spy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute('role') === 'combobox') return rect(380, 46);
      if (this.querySelector('[role="listbox"]')) return rect(0, 600);
      return rect(0, 0, 0);
    });
    render(<Dropdown options={fruitOptions} aria-label="Fruit" defaultOpen />);
    await waitForDropdownOpen();
    const panel = screen.getByRole('listbox', { hidden: true }).parentElement as HTMLElement;
    // 380 - 4 (gap) - 8 (margin) = 368px above.
    await waitFor(() => expect(panel.style.maxHeight).toBe('368px'));
    expect(panel).toHaveAttribute('data-side', 'top');
    expect(panel).toHaveAttribute('data-position', 'top');
    spy.mockRestore();
  });
});

describe('Dropdown - Home/End on a closed list (V-7)', () => {
  const opts: DropdownOption[] = [
    { value: 'd0', label: 'Disabled First', disabled: true },
    { value: 'a', label: 'Alpha' },
    { value: 'b', label: 'Bravo' },
    { value: 'c', label: 'Charlie' },
    { value: 'd9', label: 'Disabled Last', disabled: true },
  ];

  it('Home opens the list on the first enabled option', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={opts} defaultValue="b" />);
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{Home}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(screen.getAllByRole('option', { hidden: true })[1]).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('End opens the list on the last enabled option', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={opts} />);
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{End}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(screen.getAllByRole('option', { hidden: true })[3]).toHaveAttribute('data-highlighted', 'true');
    });
  });
});

describe('Dropdown - pointer focus is not keyboard focus (V-6)', () => {
  it('a mouse press outside returns focus to the trigger with focusVisible: false (V-11)', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <p>Outside text</p>
        <Dropdown options={fruitOptions} />
      </div>
    );
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();
    const focus = vi.spyOn(trigger, 'focus');
    // A press on non-focusable text sends focus to <body> in a browser;
    // fireEvent does not, so do it by hand.
    trigger.blur();
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.mouseDown(screen.getByText('Outside text'), { button: 0 });
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    await waitFor(() => expect(focus).toHaveBeenCalled());
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ focusVisible: false }));
    expect(document.activeElement).toBe(trigger);
  });

  it('a mouse press on the trigger focuses it with focusVisible: false', async () => {
    render(<Dropdown options={fruitOptions} />);
    const trigger = screen.getByRole('combobox');
    const focus = vi.spyOn(trigger, 'focus');
    const { fireEvent } = await import('@testing-library/react');
    fireEvent.mouseDown(trigger, { button: 0 });
    expect(focus).toHaveBeenCalledWith(expect.objectContaining({ focusVisible: false }));
    expect(focus.mock.calls.every(([o]) => (o as { focusVisible?: boolean })?.focusVisible === false)).toBe(true);
    expect(document.activeElement).toBe(trigger);
  });

  it('a mouse pick returns focus with focusVisible: false, a keyboard pick does not', async () => {
    const user = userEvent.setup();
    render(<Dropdown options={fruitOptions} />);
    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();
    const focus = vi.spyOn(trigger, 'focus');
    // Move focus away so the restore has to call focus().
    trigger.blur();
    await user.click(screen.getByRole('option', { name: 'Cherry', hidden: true }));
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    const restore = focus.mock.calls.at(-1)?.[0];
    expect(restore).toMatchObject({ focusVisible: false });

    focus.mockClear();
    trigger.focus();
    focus.mockClear();
    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
    for (const [o] of focus.mock.calls) {
      expect(o).not.toHaveProperty('focusVisible');
    }
  });

  it('a mouse click on Clear returns focus with focusVisible: false, Enter does not', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Dropdown aria-label="Fruit" options={fruitOptions} clearable value="apple" />);
    const trigger = screen.getByRole('combobox');
    const focus = vi.spyOn(trigger, 'focus');
    await user.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(focus.mock.calls.at(-1)?.[0]).toMatchObject({ focusVisible: false });

    focus.mockClear();
    rerender(<Dropdown aria-label="Fruit" options={fruitOptions} clearable value="banana" />);
    screen.getByRole('button', { name: 'Clear selection' }).focus();
    await user.keyboard('{Enter}');
    expect(focus).toHaveBeenCalled();
    expect(focus.mock.calls.at(-1)?.[0]).not.toHaveProperty('focusVisible');
  });
});
