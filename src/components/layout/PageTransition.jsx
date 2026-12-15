export default function PageTransition({ children }) {
  return (
    <div className="w-full h-full page-enter">
      {children}
    </div>
  )
}
