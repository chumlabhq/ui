"use client";

import { useState } from "react";
import { type Step, Stepper } from "@chumlab/ui/stepper";

const ClipboardIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M8 2a1 1 0 000 2h4a1 1 0 100-2H8z" />
    <path
      fillRule="evenodd"
      d="M3 5a2 2 0 012-2 3 3 0 003 3h4a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm3 5a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h4a1 1 0 100-2H7z"
      clipRule="evenodd"
    />
  </svg>
);

const TruckIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
    <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
  </svg>
);

const CreditCardIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
    <path
      fillRule="evenodd"
      d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z"
      clipRule="evenodd"
    />
  </svg>
);

const UserIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className}>
    <path
      fillRule="evenodd"
      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
      clipRule="evenodd"
    />
  </svg>
);

const checkoutSteps: Step[] = [
  {
    id: "account",
    label: "Account",
    description: "Create your account",
    icon: <UserIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "payment",
    label: "Payment",
    description: "Add payment method",
    icon: <CreditCardIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "shipping",
    label: "Shipping",
    description: "Set delivery address",
    icon: <TruckIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
  {
    id: "confirm",
    label: "Confirm",
    description: "Review your order",
    // Not a check: beside the real completed check, a pending step drawn as
    // one read as done.
    icon: <ClipboardIcon className="w-4 h-4 sm:w-5 sm:h-5" />,
  },
];

export default function StepperExample() {
  const [checkoutStep, setCheckoutStep] = useState<string>("payment");
  return (
    <Stepper
      steps={checkoutSteps}
      value={checkoutStep}
      onValueChange={(id) => setCheckoutStep(id as string)}
      variant="icon"
      showDescriptions
      showConnectors
      labelPosition="bottom"
      fullWidth
      isStepClickable={() => true}
      classes={{
        itemText: "text-sm font-medium leading-tight mt-1 transition-colors",
        // Below `sm` each step is 64 px and its description wraps, so
        // the four steps fit a phone's card instead of scrolling.
        item: "max-sm:w-16",
      }}
    />
  );
}
