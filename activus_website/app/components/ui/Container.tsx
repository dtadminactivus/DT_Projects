import React from "react"

const Container = (props: any) => {
    return (
        <div>
            <div className={`container mx-auto px-4 ${props.className}`}>
                {props.children}
            </div>
        </div>
    )
}

export default Container