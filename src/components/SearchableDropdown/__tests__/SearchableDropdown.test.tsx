import { beforeEach } from "vitest";
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchableDropdown from "../SearchableDropdown.js";
import type { SearchableDropdownOption } from "../utils/types.js";

import { setReducedMotion } from "../../../test/matchMedia.js";

// The stub answers nothing by default, so every file that renders a
// motion-aware component states the preference it is testing under.
beforeEach(() => setReducedMotion(false));

async function waitForDropdownOpen() {
  await waitFor(() => {
    const listbox = screen.getByRole('listbox', { hidden: true });
    expect(listbox).toBeInTheDocument();
  }, { timeout: 2000 });
  await new Promise(resolve => setTimeout(resolve, 100));
}

const fruitOptions: SearchableDropdownOption[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'date', label: 'Date' },
  { value: 'elderberry', label: 'Elderberry' },
];

const optionsWithDisabled: SearchableDropdownOption[] = [
  { value: 'opt1', label: 'Option 1' },
  { value: 'opt2', label: 'Option 2', disabled: true },
  { value: 'opt3', label: 'Option 3' },
  { value: 'opt4', label: 'Option 4', disabled: true },
  { value: 'opt5', label: 'Option 5' },
];

describe('SearchableDropdown - Basic Rendering', () => {
  it('should render with required props', () => {
    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should render default trigger with type="button"', () => {
    render(<SearchableDropdown options={fruitOptions} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('type', 'button');
  });

  it('should render placeholder text', () => {
    render(<SearchableDropdown options={fruitOptions} placeholder="Choose fruit" />);

    expect(screen.getByRole('combobox')).toHaveTextContent('Choose fruit');
  });

  it('should render with label', () => {
    render(
      <SearchableDropdown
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
      <SearchableDropdown
        options={fruitOptions}
        label="Required Field"
        required
      />
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('should render selected value', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        value="banana"
      />
    );

    expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
  });
});

describe('SearchableDropdown - Controlled Behavior', () => {
  it('should call onValueChange when option selected', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SearchableDropdown
        options={fruitOptions}
        onValueChange={handleChange}
      />
    );

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    const options = screen.getAllByRole('option', { hidden: true });
    await user.click(options[1]);

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalledWith('banana', expect.any(Object));
    });
  });

  it('should respect controlled value prop', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    const { rerender } = render(
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
        onValueChange={handleChange}
      />
    );

    expect(screen.getByRole('combobox')).toHaveTextContent('Apple');

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const options = screen.getAllByRole('option', { hidden: true });
    await user.click(options[2]);

    rerender(
      <SearchableDropdown
        options={fruitOptions}
        value="cherry"
        onValueChange={handleChange}
      />
    );

    expect(screen.getByRole('combobox')).toHaveTextContent('Cherry');
  });

  it('should call onOpenChange when dropdown opens/closes', async () => {
    const user = userEvent.setup();
    const handleOpenChange = vi.fn();

    render(
      <SearchableDropdown
        options={fruitOptions}
        onOpenChange={handleOpenChange}
      />
    );

    await user.click(screen.getByRole('combobox'));
    expect(handleOpenChange).toHaveBeenCalledWith(true);
  });
});

describe('SearchableDropdown - Uncontrolled Behavior', () => {
  it('should use defaultValue', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        defaultValue="cherry"
      />
    );

    expect(screen.getByRole('combobox')).toHaveTextContent('Cherry');
  });

  it('should update internal state when option selected', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        defaultValue="apple"
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const options = screen.getAllByRole('option', { hidden: true });
    await user.click(options[2]);

    expect(screen.getByRole('combobox')).toHaveTextContent('Cherry');
  });

  it('should use defaultOpen', async () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        defaultOpen
      />
    );

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    });
  });
});

describe('SearchableDropdown - Click Interactions', () => {
  it('should open dropdown on trigger click', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));

    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
  });

  it('should close dropdown when option clicked', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const options = screen.getAllByRole('option', { hidden: true });
    await user.click(options[0]);

    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('should not open when disabled trigger is clicked', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} disabled />);

    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });

  it('should close dropdown on click outside', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <SearchableDropdown options={fruitOptions} />
        <button>Outside</button>
      </div>
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    await user.click(screen.getByText('Outside'));

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('should toggle dropdown on repeated trigger clicks', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('SearchableDropdown - Search Functionality', () => {
  it('should show search input when open', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const searchInput = screen.getByLabelText('Search options');
    expect(searchInput).toBeInTheDocument();
  });

  it('should filter options based on search query', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const searchInput = screen.getByLabelText('Search options');
    await user.type(searchInput, 'ban');

    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      expect(options).toHaveLength(1);
      expect(options[0]).toHaveTextContent('Banana');
    });
  });

  it('should show no results message when no options match', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} emptyContent="Nothing found" />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const searchInput = screen.getByLabelText('Search options');
    await user.type(searchInput, 'xyz');

    await waitFor(() => {
      expect(screen.getByText('Nothing found')).toBeInTheDocument();
    });
  });

  it('should hide search input when showSearch is false', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} showSearch={false} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.queryByLabelText('Search options')).not.toBeInTheDocument();
  });

  it('should auto-focus search input when dropdown opens', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    await waitFor(() => {
      const searchInput = screen.getByLabelText('Search options');
      expect(searchInput).toHaveFocus();
    }, { timeout: 2000 });
  });

  it('should use custom search placeholder', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} searchPlaceholder="Type to filter..." />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.getByPlaceholderText('Type to filter...')).toBeInTheDocument();
  });
});

describe('SearchableDropdown - Async Search', () => {
  it('should call searchOptions with debounced query', async () => {
    const user = userEvent.setup();
    const handleSearch = vi.fn().mockResolvedValue([
      { value: 'result1', label: 'Result 1' },
    ]);

    render(
      <SearchableDropdown
        searchOptions={handleSearch}
        searchDebounce={100}
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const searchInput = screen.getByLabelText('Search options');
    await user.type(searchInput, 'test');

    await waitFor(() => {
      expect(handleSearch).toHaveBeenCalledWith('test');
    }, { timeout: 3000 });
  });

  it('should show shimmer during loading', async () => {
    render(
      <SearchableDropdown
        options={[]}
        loading={true}
        shimmerCount={3}
        defaultOpen
      />
    );

    await waitForDropdownOpen();

    await waitFor(() => {
      const listbox = screen.getByRole('listbox', { hidden: true });
      expect(listbox).toBeInTheDocument();
    });
  });
});

describe('SearchableDropdown - Keyboard Navigation', () => {
  it('should open dropdown with ArrowDown', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => {
      expect(screen.getByRole('listbox', { hidden: true })).toBeInTheDocument();
    });
  });

  it('should close dropdown with Escape', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('should restore focus to trigger after Escape', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it('should navigate options with ArrowDown and select with Enter', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SearchableDropdown
        options={fruitOptions}
        onValueChange={handleChange}
        showSearch={false}
      />
    );

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{ArrowDown}');
    await user.keyboard('{Enter}');

    await waitFor(() => {
      expect(handleChange).toHaveBeenCalled();
    }, { timeout: 3000 });
  });

  it('should jump to first option with Home', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} showSearch={false} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');
    await user.keyboard('{Home}');

    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      const firstOption = options[0];
      expect(firstOption).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should jump to last option with End', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} showSearch={false} />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();
    await user.keyboard('{End}');

    await waitFor(() => {
      const options = screen.getAllByRole('option', { hidden: true });
      const lastOption = options[options.length - 1];
      expect(lastOption).toHaveAttribute('data-highlighted', 'true');
    });
  });

  it('should skip disabled options when opening and navigating from trigger', async () => {
    const user = userEvent.setup();
    const optionsFirstDisabled: SearchableDropdownOption[] = [
      { value: 'd1', label: 'Disabled First', disabled: true },
      { value: 'e1', label: 'Enabled 1' },
      { value: 'e2', label: 'Enabled 2' },
    ];

    render(<SearchableDropdown options={optionsFirstDisabled} showSearch={false} id="skip-disabled" />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();

    await user.keyboard('{ArrowDown}');
    await waitForDropdownOpen();

    await waitFor(() => {
      const activeId = trigger.getAttribute('aria-activedescendant');
      expect(activeId).toBeTruthy();
      const activeEl = document.getElementById(activeId || '');
      expect(activeEl).toBeInTheDocument();
      expect(activeEl).not.toHaveAttribute('aria-disabled', 'true');
      expect(activeEl).toHaveTextContent('Enabled 1');
    });
  });
});

describe('SearchableDropdown - Clearable Behavior', () => {
  it('should show clear button when value selected', async () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        defaultValue="apple"
        clearable
      />
    );

    const clearButton = screen.getByLabelText('Clear selection');
    expect(clearButton).toBeInTheDocument();
  });

  it('should clear selection when clear button clicked', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
        onValueChange={handleChange}
        clearable
      />
    );

    await user.click(screen.getByLabelText('Clear selection'));
    expect(handleChange).toHaveBeenCalledWith(null, null);
  });

  it('should clear selection with Delete key', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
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
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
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

describe('SearchableDropdown - Disabled State', () => {
  it('should disable trigger when disabled prop is true', () => {
    render(<SearchableDropdown options={fruitOptions} disabled />);

    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('should not respond to keyboard when disabled', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} disabled />);

    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await user.keyboard('{ArrowDown}');

    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should render disabled options with aria-disabled', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={optionsWithDisabled} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const options = screen.getAllByRole('option', { hidden: true });
    expect(options[1]).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('SearchableDropdown - Error State', () => {
  it('should set aria-invalid when error is true', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        error
      />
    );

    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('should display error message', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        error
        errorMessage="This field is required"
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('This field is required');
  });

  it('should link error message with aria-describedby', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        error
        errorMessage="Required"
        id="test"
      />
    );

    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-describedby', 'test-error');
  });
});

describe('SearchableDropdown - Empty State', () => {
  it('should show default empty message when no options', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={[]} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.getByText('No results found')).toBeInTheDocument();
  });

  it('should show custom empty message', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={[]}
        emptyContent="Nothing here"
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});

describe('SearchableDropdown - Custom Content', () => {
  it('should render option content property', async () => {
    const user = userEvent.setup();

    const options: SearchableDropdownOption[] = [
      { value: 'a', label: 'Option A', content: <span data-testid="custom">Custom A</span> },
    ];

    render(<SearchableDropdown options={options} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.getByTestId('custom')).toHaveTextContent('Custom A');
  });

  it('should render selectedContent in trigger when selected', async () => {
    const user = userEvent.setup();

    const options: SearchableDropdownOption[] = [
      {
        value: 'a',
        label: 'Option A',
        selectedContent: <span data-testid="selected-content">Selected A</span>,
      },
    ];

    render(<SearchableDropdown options={options} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const optionEls = screen.getAllByRole('option', { hidden: true });
    await user.click(optionEls[0]);

    expect(screen.getByTestId('selected-content')).toHaveTextContent('Selected A');
  });
});

describe('SearchableDropdown - Form Integration', () => {
  it('should render hidden input with name prop', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        name="fruit"
        value="apple"
      />
    );

    const hiddenInput = document.querySelector('input[name="fruit"]');
    expect(hiddenInput).toBeInTheDocument();
    expect(hiddenInput).toHaveAttribute('value', 'apple');
  });

  it('should update hidden input when value changes', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        name="fruit"
        defaultValue="apple"
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const options = screen.getAllByRole('option', { hidden: true });
    await user.click(options[2]);

    const hiddenInput = document.querySelector('input[name="fruit"]');
    expect(hiddenInput).toHaveAttribute('value', 'cherry');
  });

  it('should submit empty value when controlled value is not in options (orphan)', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        name="fruit"
        value="deleted-option-id"
      />
    );

    const hiddenInput = document.querySelector('input[name="fruit"]');
    expect(hiddenInput).toBeInTheDocument();
    expect(hiddenInput).toHaveAttribute('value', '');
  });

  it('should call onFocus callback', async () => {
    const handleFocus = vi.fn();

    render(
      <SearchableDropdown
        options={fruitOptions}
        onFocus={handleFocus}
      />
    );

    screen.getByRole('combobox').focus();

    await waitFor(() => {
      expect(handleFocus).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'focus', target: screen.getByRole('combobox') }),
      );
    });
  });

  it('should call onBlur callback', async () => {
    const user = userEvent.setup();
    const handleBlur = vi.fn();

    render(
      <div>
        <SearchableDropdown
          options={fruitOptions}
          onBlur={handleBlur}
        />
        <button>Other</button>
      </div>
    );

    screen.getByRole('combobox').focus();
    await user.click(screen.getByText('Other'));

    await waitFor(() => {
      expect(handleBlur).toHaveBeenCalledWith(expect.objectContaining({ type: 'blur' }));
    });
  });
});

describe('SearchableDropdown - Accessibility', () => {
  it('should have proper ARIA roles', () => {
    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('should link trigger to listbox with aria-controls', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} id="test" />);

    const trigger = screen.getByRole('combobox');
    await user.click(trigger);
    await waitForDropdownOpen();

    expect(trigger).toHaveAttribute('aria-controls', 'test-listbox');
    const listbox = screen.getByRole('listbox', { hidden: true });
    expect(listbox).toHaveAttribute('id', 'test-listbox');
  });

  it('should have live region for status updates', () => {
    render(<SearchableDropdown options={fruitOptions} />);

    const status = document.querySelector('[role="status"][aria-live="polite"]');
    expect(status).toBeInTheDocument();
  });

  it('should link label with trigger via aria-labelledby', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        label="Choose"
        id="test"
      />
    );

    const trigger = screen.getByRole('combobox');
    expect(trigger).toHaveAttribute('aria-labelledby', 'test-label');
  });

  it('should use aria-label prop for listbox', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        aria-label="Select fruit"
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const listbox = screen.getByRole('listbox', { hidden: true });
    expect(listbox).toHaveAttribute('aria-label', 'Select fruit');
  });

  it('should have aria-autocomplete on search input', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const searchInput = screen.getByLabelText('Search options');
    expect(searchInput).toHaveAttribute('aria-autocomplete', 'list');
  });
});

describe('SearchableDropdown - Custom Trigger', () => {
  it('should render custom trigger via renderTrigger', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        renderTrigger={({ ref, ...rest }) => (
          <button ref={ref as React.RefCallback<HTMLButtonElement>} {...rest} type="button">
            Custom trigger
          </button>
        )}
      />
    );

    expect(screen.getByText('Custom trigger')).toBeInTheDocument();
  });

  it('should pass correct props to renderTrigger', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
        renderTrigger={({ ref, ...rest }, { isOpen, selectedOption }) => (
          <button ref={ref as React.RefCallback<HTMLButtonElement>} {...rest}>
            {selectedOption?.label || 'None'} - {isOpen ? 'Open' : 'Closed'}
          </button>
        )}
      />
    );

    expect(screen.getByText('Apple - Closed')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveAttribute('type', 'button');

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.getByText('Apple - Open')).toBeInTheDocument();
  });

  it('should pass type="button" in props so custom trigger need not set it', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        renderTrigger={({ ref, ...rest }) => (
          <button ref={ref as React.RefCallback<HTMLButtonElement>} {...rest}>
            Custom
          </button>
        )}
      />
    );
    expect(screen.getByRole('combobox')).toHaveAttribute('type', 'button');
  });
});

describe('SearchableDropdown - Custom Icons', () => {
  it('should render custom chevron icon', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        chevronIcon={<span data-testid="custom-chevron">V</span>}
      />
    );

    expect(screen.getByTestId('custom-chevron')).toBeInTheDocument();
  });

  it('should hide chevron when showChevron is false', () => {
    const { container } = render(
      <SearchableDropdown
        options={fruitOptions}
        showChevron={false}
      />
    );

    const svgs = container.querySelectorAll('svg');
    const triggerSvgs = Array.from(svgs).filter(
      svg => screen.getByRole('combobox').contains(svg)
    );
    expect(triggerSvgs).toHaveLength(0);
  });

  it('should render custom check icon for selected option', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
        selectedIcon={<span data-testid="custom-check">OK</span>}
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.getByTestId('custom-check')).toBeInTheDocument();
  });

  it('should hide check icon when showSelectedIcon is false', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        value="apple"
        showSelectedIcon={false}
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    expect(screen.queryByTestId('custom-check')).not.toBeInTheDocument();
  });
});

describe('SearchableDropdown - Position & Portal', () => {
  it('should set correct position attribute', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        dropdownSide="top"
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const panel = document.querySelector('[data-dropdown-id]');
    expect(panel).toHaveAttribute('data-position');
  });

  it('should set custom z-index', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        dropdownZIndex={999}
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    // The panel carries the positioning; the listbox inside it carries options.
    const panel = document.querySelector<HTMLElement>('[data-dropdown-id]')!;
    expect(panel.style.zIndex).toBe('999');
  });

  it('should keep mounted when keepMounted is true', async () => {
    const user = userEvent.setup();

    render(
      <SearchableDropdown
        options={fruitOptions}
        keepMounted
      />
    );

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    await user.click(screen.getByRole('combobox'));

    const panel = document.querySelector<HTMLElement>('[data-dropdown-id]')!;
    expect(panel).toBeInTheDocument();
    expect(panel.style.display).toBe('none');
  });
});

describe('SearchableDropdown - lockScroll', () => {
  it('adds wheel and touchmove listeners when lockScroll=true and dropdown opens', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');
    const user = userEvent.setup();

    const { unmount } = render(
      <SearchableDropdown options={fruitOptions} lockScroll />
    );

    await user.click(screen.getByRole('combobox'));

    expect(addSpy).toHaveBeenCalledWith(
      'wheel',
      expect.any(Function),
      expect.objectContaining({ capture: true })
    );
    expect(addSpy).toHaveBeenCalledWith(
      'touchmove',
      expect.any(Function),
      expect.objectContaining({ capture: true })
    );

    unmount();

    expect(removeSpy).toHaveBeenCalledWith(
      'wheel',
      expect.any(Function),
      expect.objectContaining({ capture: true })
    );
    expect(removeSpy).toHaveBeenCalledWith(
      'touchmove',
      expect.any(Function),
      expect.objectContaining({ capture: true })
    );

    addSpy.mockRestore();
    removeSpy.mockRestore();
  });
});

describe('SearchableDropdown - Search input Escape/Tab capture', () => {
  it('closes dropdown when Tab is pressed in the search input', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    // Search input is focused automatically; Tab should close the dropdown
    const searchInput = screen.getByLabelText('Search options');
    searchInput.focus();
    await user.keyboard('{Tab}');

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    });
  });

  it('closes dropdown when Escape is pressed in the search input', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    await user.click(screen.getByRole('combobox'));
    await waitForDropdownOpen();

    const searchInput = screen.getByLabelText('Search options');
    searchInput.focus();
    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    });
  });
});

describe('SearchableDropdown - Edge Cases', () => {
  it('should handle empty options array', () => {
    render(<SearchableDropdown options={[]} />);

    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('should handle undefined value gracefully', () => {
    render(
      <SearchableDropdown
        options={fruitOptions}
        value={undefined}
      />
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('should handle rapid open/close cycles', async () => {
    const user = userEvent.setup();

    render(<SearchableDropdown options={fruitOptions} />);

    const trigger = screen.getByRole('combobox');

    await user.click(trigger);
    await user.click(trigger);
    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded');
  });

  it('should cleanup on unmount', () => {
    const { unmount } = render(<SearchableDropdown options={fruitOptions} />);

    unmount();
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });
});

describe("SearchableDropdown search field takes its text direction from its text", () => {
  it("lays out the placeholder and typed text by their first strong character", async () => {
    render(<SearchableDropdown options={fruitOptions} defaultOpen />);
    expect(screen.getByPlaceholderText("Search...").className.split(" ")).toEqual(
      expect.arrayContaining(["[unicode-bidi:plaintext]", "placeholder:[unicode-bidi:plaintext]"]),
    );
  });
});

describe("SearchableDropdown - docs QA round 1", () => {
  const countries = [
    { value: "ng", label: "Nigeria" },
    { value: "de", label: "Germany" },
  ];

  it("keeps showing an option picked from async results after the menu closes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SearchableDropdown
        aria-label="Country"
        placeholder="Search countries..."
        searchOptions={() => Promise.resolve(countries)}
        searchDebounce={0}
        onValueChange={onValueChange}
      />,
    );
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    await user.type(screen.getByLabelText("Search options"), "ger");
    await user.click(await screen.findByRole("option", { name: "Nigeria" }));

    expect(onValueChange).toHaveBeenCalledWith("ng", expect.objectContaining({ label: "Nigeria" }));
    expect(trigger).toHaveTextContent("Nigeria");
    expect(trigger).not.toHaveAttribute("data-placeholder");

    // Reopened before any query, the selection is listed and marked.
    await user.click(trigger);
    expect(await screen.findByRole("option", { name: "Nigeria" })).toHaveAttribute("aria-selected", "true");
  });

  it("leaves Tab and Escape pressed on another control alone while open", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <button>Elsewhere</button>
        <button>Next</button>
        <SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen />
      </div>,
    );
    const trigger = screen.getByRole("combobox");
    screen.getByText("Elsewhere").focus();

    await user.keyboard("{Tab}");
    expect(screen.getByText("Next")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByText("Next")).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  it("does not report a blur when opening moves focus into the search field", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    const onFocus = vi.fn();
    render(
      <div>
        <SearchableDropdown aria-label="Fruit" options={fruitOptions} onBlur={onBlur} onFocus={onFocus} />
        <button>Other</button>
      </div>,
    );
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    await waitFor(() => expect(screen.getByLabelText("Search options")).toHaveFocus());
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).not.toHaveBeenCalled();

    await user.click(screen.getByRole("option", { name: "Banana" }));
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onBlur).not.toHaveBeenCalled();

    await user.click(screen.getByText("Other"));
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("marks the trigger invalid when the browser refuses a required submit, until a choice", async () => {
    const user = userEvent.setup();
    render(
      <form>
        <SearchableDropdown aria-label="Fruit" name="fruit" required options={fruitOptions} />
      </form>,
    );
    const trigger = screen.getByRole("combobox");
    expect(trigger).not.toHaveAttribute("data-error");
    const hidden = document.querySelector('input[name="fruit"]') as HTMLInputElement;
    hidden.form?.checkValidity();
    await waitFor(() => expect(trigger).toHaveAttribute("data-error"));
    expect(trigger).toHaveAttribute("aria-invalid", "true");

    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "Apple" }));
    expect(trigger).not.toHaveAttribute("data-error");
  });

  it("holds the panel to at least the trigger's width through a variable a width class can override", async () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen />);
    const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
    expect(panel.className.split(" ")).toContain("min-w-[var(--cl-anchor-width)]");
    await waitFor(() => expect(panel.style.getPropertyValue("--cl-anchor-width")).toMatch(/px$/));
    // A consumer's own minimum replaces the library's.
    const { unmount } = render(
      <SearchableDropdown aria-label="Veg" options={fruitOptions} defaultOpen classes={{ content: "min-w-[400px]" }} />,
    );
    const panels = document.querySelectorAll("[data-dropdown-id]");
    expect(panels[1].className.split(" ")).not.toContain("min-w-[var(--cl-anchor-width)]");
    unmount();
  });

  it("caps the panel to the room on its side so its list scrolls instead of leaving the viewport", async () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen forceDropdownSide />);
    const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
    await waitFor(() => expect(panel.style.maxHeight).toMatch(/px$/));
    expect(panel.className.split(" ")).toEqual(expect.arrayContaining(["flex", "flex-col"]));
    expect(screen.getByRole("listbox").className.split(" ")).toContain("min-h-0");
  });

  it("isolates a string placeholder or label so its ellipsis stays at its end in RTL", () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} placeholder="Select a fruit..." />);
    expect(screen.getByRole("combobox").querySelector("bdi")).toHaveTextContent("Select a fruit...");
  });

  it("separates the required marker from the label text", () => {
    render(<SearchableDropdown label="Fruit" required options={fruitOptions} />);
    expect(screen.getByText("Fruit").querySelector('[aria-hidden="true"]')?.textContent).toBe(" *");
  });

  it("gives the clear button a coarse-pointer target and the value room for it", () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultValue="apple" clearable />);
    const clear = screen.getByRole("button", { name: "Clear selection" });
    expect(clear.className.split(" ")).toContain("pointer-coarse:size-11");
    const value = screen.getByRole("combobox").querySelector("span") as HTMLElement;
    expect(value.className.split(" ")).toEqual(expect.arrayContaining(["pe-8", "pointer-coarse:pe-11"]));
  });
});

describe("SearchableDropdown - docs QA round 2", () => {
  /** Lays out the trigger at `triggerTop` in jsdom's 768 px viewport, the rows 40 px tall. */
  function layOut(triggerTop: number) {
    return vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = (top: number, height: number, width = 200) =>
        ({ top, bottom: top + height, left: 0, right: width, width, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
      if (this.getAttribute("role") === "combobox") return box(triggerTop, 38);
      if (this.getAttribute("role") === "option") return box(0, 40);
      if (this.hasAttribute("data-dropdown-id")) return box(0, 300);
      if (this.parentElement?.hasAttribute("data-dropdown-id") && this.getAttribute("role") !== "listbox") return box(0, 44);
      return box(0, 0, 0);
    });
  }

  it("opens a forced side too short for the search row and two options on the side with more room", async () => {
    const spy = layOut(700);
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen forceDropdownSide dropdownSide="bottom" />);
      const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(panel).toHaveAttribute("data-position", "top"));
    } finally {
      spy.mockRestore();
    }
  });

  it("keeps a forced side that has room for the search row and two options", async () => {
    const spy = layOut(560);
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen forceDropdownSide dropdownSide="bottom" />);
      const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(panel.style.maxHeight).toMatch(/px$/));
      expect(panel).toHaveAttribute("data-position", "bottom");
    } finally {
      spy.mockRestore();
    }
  });

  it("clears the refused-submit error when the form is reset", async () => {
    render(
      <form>
        <SearchableDropdown aria-label="Fruit" name="fruit" required options={fruitOptions} />
      </form>,
    );
    const trigger = screen.getByRole("combobox");
    const hidden = document.querySelector('input[name="fruit"]') as HTMLInputElement;
    hidden.form?.checkValidity();
    await waitFor(() => expect(trigger).toHaveAttribute("data-error"));

    hidden.form?.reset();
    await waitFor(() => expect(trigger).not.toHaveAttribute("data-error"));
    expect(trigger).not.toHaveAttribute("aria-invalid");
  });

  it("returns focus without the keyboard ring after a pointer pick, and with it after a keyboard pick", async () => {
    const user = userEvent.setup();
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} />);
    const trigger = screen.getByRole("combobox");
    const focus = vi.spyOn(trigger, "focus");

    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "Banana" }));
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(focus).toHaveBeenLastCalledWith(expect.objectContaining({ focusVisible: false }));

    focus.mockClear();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByLabelText("Search options")).toHaveFocus());
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(focus).toHaveBeenCalled();
    expect(focus.mock.calls.at(-1)?.[0]).not.toHaveProperty("focusVisible");
  });

  it("opens on the current value, highlighted and scrolled to, so ArrowDown moves past it", async () => {
    const user = userEvent.setup();
    const scroll = vi.spyOn(HTMLElement.prototype, "scrollIntoView").mockImplementation(() => {});
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultValue="date" />);
      await user.click(screen.getByRole("combobox"));
      const search = screen.getByLabelText("Search options");
      const date = await screen.findByRole("option", { name: "Date" });
      await waitFor(() => expect(search).toHaveAttribute("aria-activedescendant", date.id));
      expect(scroll.mock.contexts).toContain(date);

      await user.keyboard("{ArrowDown}");
      expect(search).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Elderberry" }).id);
    } finally {
      scroll.mockRestore();
    }
  });

  it("opens on the current value from the keyboard too", async () => {
    const user = userEvent.setup();
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultValue="cherry" />);
    screen.getByRole("combobox").focus();
    await user.keyboard("{ArrowDown}");
    const search = await screen.findByLabelText("Search options");
    expect(search).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Cherry" }).id);
    await user.keyboard("{Escape}");
    await user.keyboard("{Enter}");
    expect(await screen.findByLabelText("Search options")).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Cherry" }).id,
    );
  });

  it("moves the highlight to the first match when the query changes, so Enter picks it and not an option the filter moved", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultValue="elderberry" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("combobox"));
    const search = screen.getByLabelText("Search options");
    await waitFor(() => expect(search).toHaveAttribute("aria-activedescendant"));
    await user.type(search, "an");
    expect(search).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { name: "Banana" }).id);
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("banana", expect.objectContaining({ value: "banana" }));
  });

  it("types 'germ' then Enter to pick Germany", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const countries = [
      { value: "fr", label: "France" },
      { value: "de", label: "Germany" },
      { value: "gh", label: "Ghana" },
    ];
    render(<SearchableDropdown aria-label="Country" options={countries} onValueChange={onValueChange} />);
    await user.click(screen.getByRole("combobox"));
    await user.type(screen.getByLabelText("Search options"), "germ");
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("de", expect.objectContaining({ value: "de" }));
  });

  it("leaves the status region empty on mount, and names the selection once the menu has been used", async () => {
    const user = userEvent.setup();
    const { container } = render(<SearchableDropdown id="sd" aria-label="Fruit" options={fruitOptions} defaultValue="date" />);
    const status = container.querySelector("#sd-status")!;
    expect(status).toHaveTextContent("");
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Banana" }));
    expect(status).toHaveTextContent("Selected: Banana");
  });

  it("does not focus the search field when a touch opened the menu, and does after a mouse press", async () => {
    const user = userEvent.setup();
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} />);
    const trigger = screen.getByRole("combobox");
    await user.pointer([{ keys: "[TouchA]", target: trigger }]);
    await screen.findByRole("listbox");
    expect(screen.getByLabelText("Search options")).not.toHaveFocus();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).not.toBeInTheDocument());
    await user.click(trigger);
    await waitFor(() => expect(screen.getByLabelText("Search options")).toHaveFocus());
  });

  it("draws separatorBefore only while no search is typed, and never above the first row", async () => {
    const user = userEvent.setup();
    const opts: SearchableDropdownOption[] = [
      { value: "us", label: "United States", separatorBefore: true },
      { value: "gb", label: "United Kingdom" },
      { value: "af", label: "Afghanistan", separatorBefore: true },
    ];
    render(<SearchableDropdown aria-label="Country" options={opts} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: "United States" })).not.toHaveAttribute("data-separator-before");
    expect(screen.getByRole("option", { name: "Afghanistan" })).toHaveAttribute("data-separator-before");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Search options"), "a");
    expect(screen.getByRole("option", { name: "Afghanistan" })).not.toHaveAttribute("data-separator-before");
  });
});

describe("SearchableDropdown - docs QA round 3", () => {
  /**
   * The trigger at `triggerTop`, the search row 44 px, each option 40 px, and
   * the panel as tall as its rows — or its inline `min-height`, as CSS would.
   */
  function layOut(triggerTop: number) {
    return vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = (top: number, height: number, width = 200) =>
        ({ top, bottom: top + height, left: 0, right: width, width, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
      if (this.getAttribute("role") === "combobox") return box(triggerTop, 38);
      if (this.getAttribute("role") === "option") return box(0, 40);
      if (this.hasAttribute("data-dropdown-id")) {
        const rows = 44 + 40 * this.querySelectorAll('[role="option"]').length;
        return box(0, Math.max(rows, parseFloat(this.style.minHeight) || 0));
      }
      if (this.parentElement?.hasAttribute("data-dropdown-id") && this.getAttribute("role") !== "listbox") return box(0, 44);
      return box(0, 0, 0);
    });
  }

  it("holds a top-side panel's height while a filter shortens its list, so the search field stays put", async () => {
    const user = userEvent.setup();
    const spy = layOut(600);
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen forceDropdownSide dropdownSide="top" />);
      const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(panel).toHaveAttribute("data-position", "top"));
      await waitFor(() => expect(panel.style.minHeight).toBe("244px"));

      await user.type(screen.getByLabelText("Search options"), "zzz");
      await screen.findByText("No results found");
      expect(panel.style.minHeight).toBe("244px");
    } finally {
      spy.mockRestore();
    }
  });

  it("holds nothing on a bottom-side panel, whose top edge is already its anchor", async () => {
    const user = userEvent.setup();
    const spy = layOut(100);
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen dropdownSide="bottom" />);
      const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(panel).toHaveAttribute("data-position", "bottom"));
      await user.type(screen.getByLabelText("Search options"), "zzz");
      await screen.findByText("No results found");
      expect(panel.style.minHeight).toBe("");
    } finally {
      spy.mockRestore();
    }
  });
});

describe("SearchableDropdown - final regression pass", () => {
  /** The trigger at `at.top` in jsdom's 768 px viewport, a 300 px panel, 40 px rows. */
  function layOutMovable(at: { top: number }) {
    return vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const box = (top: number, height: number, width = 200) =>
        ({ top, bottom: top + height, left: 0, right: width, width, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
      if (this.getAttribute("role") === "combobox") return box(at.top, 38);
      if (this.getAttribute("role") === "option") return box(0, 40);
      if (this.hasAttribute("data-dropdown-id")) return box(0, 300);
      if (this.parentElement?.hasAttribute("data-dropdown-id") && this.getAttribute("role") !== "listbox") return box(0, 44);
      return box(0, 0, 0);
    });
  }
  const scroll = (target: EventTarget = document) =>
    act(async () => {
      target.dispatchEvent(new Event("scroll"));
      await new Promise((resolve) => setTimeout(resolve, 50));
    });

  it("decides the side again when the page scrolls, so a menu opened far off-screen comes back below its trigger", async () => {
    const at = { top: 700 };
    const spy = layOutMovable(at);
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen />);
      const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(panel).toHaveAttribute("data-position", "top"));
      at.top = 100;
      await scroll();
      await waitFor(() => expect(panel).toHaveAttribute("data-position", "bottom"));
    } finally {
      spy.mockRestore();
    }
  });

  it("does not decide the side again for a scroll inside the panel, or on a forced side", async () => {
    const at = { top: 700 };
    const spy = layOutMovable(at);
    try {
      render(
        <>
          <SearchableDropdown aria-label="Free" options={fruitOptions} defaultOpen />
          <SearchableDropdown aria-label="Forced" options={fruitOptions} defaultOpen forceDropdownSide dropdownSide="top" />
        </>,
      );
      const [free, forced] = Array.from(document.querySelectorAll<HTMLElement>("[data-dropdown-id]"));
      await waitFor(() => expect(free).toHaveAttribute("data-position", "top"));
      at.top = 100;
      await scroll(free.querySelector('[role="listbox"]') as HTMLElement);
      expect(free).toHaveAttribute("data-position", "top");
      await scroll();
      await waitFor(() => expect(free).toHaveAttribute("data-position", "bottom"));
      expect(forced).toHaveAttribute("data-position", "top");
    } finally {
      spy.mockRestore();
    }
  });

  it("stops drawing the panel while its trigger is scrolled out of view, and draws it again when it returns", async () => {
    const at = { top: 100 };
    const spy = layOutMovable(at);
    try {
      render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen />);
      const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
      await waitFor(() => expect(panel).toHaveAttribute("data-position", "bottom"));
      // Past the positioner's invisible first frame.
      await waitFor(() => expect(panel.style.opacity).toBe(""));
      at.top = -200;
      await scroll();
      await waitFor(() => expect(panel.style.opacity).toBe("0"));
      expect(panel.style.pointerEvents).toBe("none");
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-expanded", "true");
      at.top = 100;
      await scroll();
      await waitFor(() => expect(panel.style.opacity).toBe(""));
    } finally {
      spy.mockRestore();
    }
  });

  it("shows the load's error in the panel, not emptyContent, after a search rejects, and clears it on the retry", async () => {
    const user = userEvent.setup();
    const searchOptions = async (query: string): Promise<SearchableDropdownOption[]> => {
      if (query === "ber") throw new Error("down");
      return [{ value: "berlin", label: "Berlin" }];
    };
    render(
      <SearchableDropdown
        aria-label="City"
        searchOptions={searchOptions}
        searchDebounce={0}
        error
        errorMessage="Couldn't search."
        emptyContent="No cities match."
      />,
    );
    await user.click(screen.getByRole("combobox"));
    await user.type(screen.getByLabelText("Search options"), "ber");
    const panel = document.querySelector("[data-dropdown-id]") as HTMLElement;
    await waitFor(() => expect(panel.querySelector("[data-error]")).toHaveTextContent("Couldn't search."));
    expect(panel).not.toHaveTextContent("No cities match.");
    await user.type(screen.getByLabelText("Search options"), "l");
    await screen.findByRole("option", { name: "Berlin" });
    expect(panel.querySelector("[data-error]")).toBeNull();
  });

  it("says nothing was found only once an async field has searched", async () => {
    const user = userEvent.setup();
    render(
      <SearchableDropdown aria-label="Country" searchOptions={async () => []} searchDebounce={0} emptyContent="No countries found" />,
    );
    await user.click(screen.getByRole("combobox"));
    await waitForDropdownOpen();
    expect(screen.queryByText("No countries found")).toBeNull();
    await user.type(screen.getByLabelText("Search options"), "zz");
    await screen.findByText("No countries found");
  });

  it("draws the touch-size rows, the keyboard highlight bar, a part row under the cap, the clear ring and RTL search text", () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultValue="apple" clearable defaultOpen />);
    const classes = (el: Element | null) => (el as HTMLElement).className.split(" ");
    expect(classes(screen.getByRole("combobox"))).toContain("pointer-coarse:min-h-11");
    const row = screen.getAllByRole("option")[0];
    expect(classes(row)).toEqual(
      expect.arrayContaining([
        "pointer-coarse:min-h-11",
        "before:start-0",
        "before:w-0.5",
        "before:bg-cl-accent",
        "data-[highlighted]:before:opacity-100",
      ]),
    );
    expect(classes(screen.getByRole("listbox"))).toContain("max-h-[16.25rem]");
    expect(classes(screen.getByRole("button", { name: "Clear selection" }))).toEqual(
      expect.arrayContaining(["focus-visible:ring-2", "focus-visible:ring-inset", "focus-visible:ring-cl-accent"]),
    );
    expect(classes(screen.getByLabelText("Search options"))).toContain("rtl:text-right");
  });

  it("keeps a part row under the cap for 44 px touch rows (6.5 x 44 px)", () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen />);
    expect(screen.getByRole("listbox").className.split(" ")).toContain("pointer-coarse:max-h-[17.875rem]");
  });

  it("gives the search field no intrinsic width, so it cannot widen the panel past the trigger", () => {
    render(<SearchableDropdown aria-label="Fruit" options={fruitOptions} defaultOpen />);
    expect(screen.getByLabelText("Search options").className.split(" ")).toEqual(
      expect.arrayContaining(["flex-1", "w-0", "min-w-0"]),
    );
  });
});
