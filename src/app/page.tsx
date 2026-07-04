// Fallback: middleware redirects / → /ka automatically.
// This page is a safety net if the middleware is bypassed.
import { redirect } from 'next/navigation';

export default function RootPage() {
  redirect('/ka');
}
