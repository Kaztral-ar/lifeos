import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"LIFE OS — Your personal operating system",description:"A clean dashboard to track habits, study, sleep, fitness and personal goals."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
