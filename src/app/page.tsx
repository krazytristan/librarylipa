import { redirect } from 'next/navigation';

/**
 * Root page redirect. 
 * Replaces the marketing landing page to provide a direct "app-first" experience.
 */
export default function Home() {
  redirect('/dashboard');
}
