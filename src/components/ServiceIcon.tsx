import {
  Cpu,
  Flame,
  Refrigerator,
  Settings,
  Snowflake,
  ThermometerSnowflake,
  Wrench,
} from "lucide-react";

export function ServiceIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Snowflake":
      return <Snowflake className={className} />;
    case "Wrench":
      return <Wrench className={className} />;
    case "Settings":
      return <Settings className={className} />;
    case "Refrigerator":
      return <Refrigerator className={className} />;
    case "ThermometerSnowflake":
      return <ThermometerSnowflake className={className} />;
    case "Flame":
      return <Flame className={className} />;
    default:
      return <Cpu className={className} />;
  }
}
