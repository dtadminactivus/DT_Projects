import { IconTypes } from "./icons";

export default function Success({ color = '#67BAAC', fontSize = '1.6rem', rotate = 0, className = '' }: IconTypes) {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      style={{ width: '1em', height: '1em', fontSize, transform: `rotate(${rotate}deg)` }}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="40" height="40" rx="20" fill={color} />
      <path d="M13.625 20.8752L17.4167 24.6668L26.75 15.3335" stroke="white" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}