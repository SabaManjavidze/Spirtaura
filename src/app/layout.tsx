// Root layout — minimal passthrough.
// The [locale] layout provides <html> and <body> with the correct lang attribute.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
