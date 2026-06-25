import { type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  iconGradient?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  iconGradient = 'from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30',
}: EmptyStateProps) {
  return (
    <div className="text-center py-20 animate-fade-in">
      <div className={`w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${iconGradient} flex items-center justify-center`}>
        <Icon className="w-12 h-12 text-primary-500 dark:text-primary-400" />
      </div>
      <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
        {description}
      </p>
    </div>
  );
}
