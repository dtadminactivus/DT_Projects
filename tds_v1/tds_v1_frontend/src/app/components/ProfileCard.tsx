import CommonCard from "@app/shared/components/CommonCard";
import Profile from "@app/shared/icons/Profile";

interface ProfileCardProps {
  name: string
  className?: string
  role: string
}

export default function ProfileCard({ name, className = "", role }: ProfileCardProps) {
  return (
    <CommonCard className={`flex flex-col items-center gap-1 justify-center ${className}`}>
      <Profile fontSize="3rem" />
      <h1 className="font-bold text-xl">{name}</h1>
      <h1 className="">{role}</h1>
    </CommonCard>
  )
}