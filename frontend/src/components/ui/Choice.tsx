import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

interface ChoiceProps {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  icon?: ReactNode;
}
export function Choice({ label, value, options, onChange, icon }: ChoiceProps) {
  return (
    <Select.Root value={value} onValueChange={onChange}>
      <Select.Trigger className="choice" aria-label={label}>
        {icon}
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={15} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Content
        className="choices"
        position="popper"
        align="end"
        sideOffset={5}
        collisionPadding={8}
      >
        <Select.Viewport>
          {options.map((option) => (
            <Select.Item className="choice-option" key={option} value={option}>
              <Select.ItemText>{option}</Select.ItemText>
              <Select.ItemIndicator>
                <Check size={15} />
              </Select.ItemIndicator>
            </Select.Item>
          ))}
        </Select.Viewport>
      </Select.Content>
    </Select.Root>
  );
}
