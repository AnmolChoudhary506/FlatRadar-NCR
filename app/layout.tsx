import "leaflet/dist/leaflet.css";
import "@fontsource-variable/manrope";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
export const metadata = {
  title: "FlatRadar NCR · Find Your Next Home",
  description: "Fully furnished 1 BHK rentals across Noida and Greater Noida",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
