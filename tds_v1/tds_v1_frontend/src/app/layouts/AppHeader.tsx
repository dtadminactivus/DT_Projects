import { TOKEN_NAME } from "@app/core/constants/Defaults";
import Profile from "@app/shared/icons/Profile";
import { Menu, MenuItem, MenuButton } from '@szhsin/react-menu';
import { useRouter } from "next/navigation";

interface AppHeaderProps {
  className?: string,
  hide: boolean
}

export default function AppHeader({ className, hide }: AppHeaderProps) {
  const router = useRouter()

  function handleLogout() {
    localStorage.removeItem(TOKEN_NAME)
    router.replace('/')
  }  

  return (
    <div className={`pl-72 pr-6 h-14 w-full  fixed top-0 left-0 flex justify-between items-center ${hide ? "fixed" : "hidden"} ${className}`} >
      <div></div>
      <div>
        <Menu className="mr-2" arrow menuButton={<MenuButton><Profile fontSize="1.6rem" /></MenuButton>} transition>
          <MenuItem onClick={handleLogout}>Logout</MenuItem>
        </Menu>
      </div>
    </div>)
}