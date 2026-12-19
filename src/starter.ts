import { NS } from '@ns'
import { wrapper, WrapperType } from '/lib/wrapper'

export async function main(ns: NS) {
    ns.exec('lib/init.js', 'home')

    const flags = ns.flags([
        ['h', false],
        ['s', false],
        ['k', false],
    ])

    if (flags['h']) {
        ns.tprint(wrapper(`${ns.getScriptName()} starts every script at /starter`, WrapperType.INFO))
        ns.tprint(wrapper(`[-h] show this message`, WrapperType.INFO))
        ns.tprint(wrapper(`[-s] enables share`, WrapperType.INFO))
        ns.tprint(wrapper(`[-k] enables hacknet`, WrapperType.INFO))
        return
    }

    const files = ns.ls('home', 'starter/')
    for (const file of files) {
        if (!flags['s'] && file == 'starter/share.js') continue
        if (!flags['k'] && file == 'starter/hacknet.js') continue

        const pid = ns.exec(file, 'home')
        if (pid == 0) throw new Error(`could not initiate ${file}`)
    }
}
