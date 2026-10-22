



import {
  Navbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarLink,
  NavbarToggle
} from "flowbite-react"
import logo from '../assets/Gemini_Generated_Image_ni490eni490eni49.png'


const navbarTheme = {
  link: {
    base: "block py-2 pl-3 pr-4 md:p-0",
    active: {
      on: "bg-transparent text-[#10CDFE] md:bg-transparent md:text-[#10CDFE] dark:text-[#10CDFE]",
      off: "border-b md:hover:text-[#10CDFE] border-gray-100 text-gray-700 hover:text-[#10CDFE] md:border-0 dark:border-gray-700 dark:text-gray-400 dark:hover:text-[#10CDFE]",
    },
  },
};





export default function NavbarCom() {
  return (
    <Navbar className="![&>div]:flex-nowrap"  theme={navbarTheme}>
    
    
      <NavbarBrand className="w-fit">
        <img
          src={logo}
          className="mr-3 h-12 sm:h-15 "
          alt="Flowbite React Logo"
        />
        <span className="text-[#10CDFE] self-center whitespace-nowrap text-2xl  font-semibold dark:text-white">
          Electro Hub
        </span>
      </NavbarBrand>
      
      
      
      <form className="max-w-2xl" action="">

      <input type="text" className="w-full px-5 py-3 pr-12 rounded-full border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm" />
      </form>



      <NavbarToggle />
      <NavbarCollapse>
        <NavbarLink  className="text-lg" href="#" active>
          Home
        </NavbarLink>
        <NavbarLink className="text-lg"  href="#">
          About
        </NavbarLink>
        <NavbarLink className="text-lg" href="#">Services</NavbarLink>
        <NavbarLink className="text-lg" href="#">Pricing</NavbarLink>
        <NavbarLink className="text-lg" href="#">Contact</NavbarLink>
      </NavbarCollapse>
    </Navbar>
  )
}
