import "leaflet/dist/leaflet.css";
import "@fontsource-variable/manrope";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
export const metadata = {
  title: "1 bhk flat for Ankit bhai",
  description: "Fully furnished 1 BHK rentals across Noida and Greater Noida",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
