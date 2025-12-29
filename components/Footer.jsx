import LiquidChrome from "../pages/LiquidChrome"
export default function Footer(){
  return (
    
    <footer className="bg-gray-100 p-4 text-center">
      <LiquidChrome />
      © {new Date().getFullYear()} Alumni Connect
    </footer>
  )
}
