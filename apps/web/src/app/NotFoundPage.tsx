import { Link } from 'react-router';
import { EmptyState } from '../components/ui/States';

export function NotFoundPage() {
  return (
    <div className="px-4 py-20">
      <h1 className="mb-6 text-center text-2xl">Page not found</h1>
      <EmptyState
        title="Nothing on this stage"
        body="The page you were looking for does not exist."
        action={
          <Link to="/" className="text-accent text-sm font-medium underline underline-offset-4">
            Back to events
          </Link>
        }
      />
    </div>
  );
}
