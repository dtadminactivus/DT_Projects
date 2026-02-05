import React from "react";
import { AnimatePresence, motion } from "framer-motion"
import { PlusIcon, MinusIcon } from "@heroicons/react/20/solid";

interface Iitem {
    title: string;
    subtitle: string;
    isOpen: any;
    setIsOpen: any;
    i: number;
}

export default function AccordionBox(item: Iitem) {
    const expanded = item.i === item.isOpen;
    return (
        <div className="rounded-none w-full border-b-[1px] border-[#127285]">
            <motion.header
                className="flex items-center justify-between py-4 px-5 cursor-pointer"
                initial={false}
                onClick={() => item.setIsOpen(expanded ? false : item.i)}
            >
                <div className="flex space-x-4 space-x-reverse items-center">
                    <span className={`font-semibold ${expanded ? 'text-[#127285]' : 'text-[#127285]'}`}>{item.title}</span>
                </div>

                <motion.div
                    className="flex"
                    animate={{
                        rotate: expanded ? 180 : 0,
                    }}
                >
                    {expanded ? (
                        <MinusIcon className="w-6 text-[#127285]" />
                    ) : (
                        <PlusIcon className="w-6 text-[#127285]" />
                    )}
                </motion.div>
            </motion.header >

            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        key="content"
                        initial="collapsed"
                        animate="open"
                        exit="collapsed"
                        variants={{
                            open: { opacity: 1, height: "auto" },
                            collapsed: { opacity: 0, height: "0" },
                        }}
                        transition={{ duration: 0.6, ease: [0.04, 0.62, 0.83, 0.90] }}
                    >
                        <div className="p-4">
                            <p className="text-base text-[#636f7d]">
                                {item.subtitle}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div >
    );
}