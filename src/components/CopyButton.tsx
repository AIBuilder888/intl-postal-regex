import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
  variant?: 'default' | 'primary' | 'subtle' | 'dark';
  size?: 'sm' | 'md';
  className?: string;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below for restricted iframe contexts
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CopyButton({
  text,
  label = '复制',
  copiedLabel = '已复制',
  ariaLabel,
  variant = 'default',
  size = 'sm',
  className = '',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const sizeClass =
    size === 'sm' ? 'px-3 py-1.5 text-xs gap-1.5' : 'px-4 py-2 text-sm gap-2';

  const variantClass = {
    default:
      'bg-white text-[#0F172A] border border-[#CBD5E1] hover:bg-[#F8FAFC] hover:border-[#94A3B8]',
    primary:
      'bg-[#1D4ED8] text-white border border-[#1D4ED8] hover:bg-[#1E40AF]',
    subtle:
      'bg-transparent text-[#475569] border border-transparent hover:text-[#0F172A] hover:bg-[#F1F5F9]',
    dark:
      'bg-[#1E293B] text-[#F8FAFC] border border-[#334155] hover:bg-[#334155]',
  }[variant];

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel ?? label}
      className={`inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-1 cursor-pointer ${sizeClass} ${variantClass} ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
