import type { Meta, StoryObj } from "@storybook/nextjs-vite";

interface ButtonProps {
  label: string;
  disabled?: boolean;
}

const Button = ({ label, disabled = false }: ButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {label}
  </button>
);

const meta = {
  title: "공통/Button",
  component: Button,
  args: { label: "평가 제출하기" },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};
