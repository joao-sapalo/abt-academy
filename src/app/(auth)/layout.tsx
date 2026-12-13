export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="wrap flex justify-center py-8 sm:py-14"><div className="w-full max-w-md">{children}</div></div>;
}
