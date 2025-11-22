import { Target } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-semibold font-headline">
        <Target className="h-6 w-6 text-primary" />
        <span className="">WithinFullstack</span>
    </div>
  );
}
