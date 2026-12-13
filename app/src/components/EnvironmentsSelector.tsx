import { useEffect, useState } from "react"
import { envGetEnvIdGet } from "../api/generated";


export default function EnvironmentSelector() {

    const [envs, setEnvs] = useState([])

    async function get_envs() {
        const x = await envGetEnvIdGet(null)
        if (x.ok) {
            console.log("envv", x.data);
        }

    }
    useEffect(() => {
        get_envs()
    }, [])
    return (
        <>

        </>
    )
}