import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant/20 py-6 mt-12">
      <div className="flex flex-col md:flex-row justify-between items-center w-full px-4 md:px-10 max-w-7xl mx-auto gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <span className="headline-font text-lg font-bold text-on-surface">CivicVillage</span>
          <p className="text-xs text-secondary">© 2024 CivicVillage Hackathon. Built for Local Governance.</p>
        </div>
        <div className="flex gap-6">
          <Link href="#" className="text-xs text-on-surface-variant hover:text-primary transition-colors">
            Privacy Policy
          </Link>
          <Link href="#" className="text-xs text-on-surface-variant hover:text-primary transition-colors">
            Terms of Service
          </Link>
          <Link href="#" className="text-xs text-on-surface-variant hover:text-primary transition-colors">
            Contact Support
          </Link>
        </div>
      </div>
    </footer>
  );
}
