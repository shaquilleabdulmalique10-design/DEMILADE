import "./globals.css";
export const metadata = { appleWebApp: { capable: true, statusBarStyle: "black-translucent" as const, title: "Demilade" }, title: "Project One: The Beginning of Everything" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const, themeColor: "#0d1238" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<div className="turn"><span>📱</span>Turn your phone sideways to play<label style={{ fontSize: 14, textDecoration: "underline" }}><input type="checkbox" hidden />Can’t rotate? Play upright</label></div></body></html>;
}
