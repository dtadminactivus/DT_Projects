import { IconTypes } from "./icons";

export default function Arrow({ className, rotate = 0, color = "#000000", fontSize = "1.6rem" }: IconTypes) {
  return (
    <svg
      width="800px"
      height="800px"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      style={{ fontSize, width: "1em", height: "1em", transform: `rotate(${rotate}deg)` }}
      xmlns="http://www.w3.org/2000/svg">
      <path d="M6 12H18M18 12L13 7M18 12L13 17" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>)
}