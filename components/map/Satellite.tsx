export const imagery =
  "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg";
export function SatelliteCredit() {
  return (
    <div className="satCredit">
      <a
        href="https://cloudless.eox.at"
        target="_blank"
        rel="noopener noreferrer"
      >
        EOxCloudless
      </a>{" "}
      by{" "}
      <a href="https://maps.eox.at/" target="_blank" rel="noopener noreferrer">
        EOX IT Services GmbH
      </a>{" "}
      (Contains modified Copernicus Sentinel data 2025) ·{" "}
      <a
        href="https://creativecommons.org/licenses/by-nc-sa/4.0/"
        target="_blank"
        rel="noopener noreferrer"
      >
        CC BY-NC-SA 4.0
      </a>
    </div>
  );
}
