import { NS } from '@ns'
import { wrapper, WrapperType } from '/lib/wrapper'

export async function main(ns: NS) {
    const flags = ns.flags([
        ['h', false],
        ['s', null],
        ['f', null],
        ['t', null],
        ['a', null],
        ['r', false],
        ['p', false],
    ])

    if (flags['h']) {
        ns.tprint(wrapper(`${ns.getScriptName()} set style options`, WrapperType.INFO))
        ns.tprint(wrapper(`[-h] show this message`, WrapperType.INFO))
        ns.tprint(wrapper(`[-s] set font size`, WrapperType.INFO))
        ns.tprint(wrapper(`[-f] set font family`, WrapperType.INFO))
        ns.tprint(wrapper(`[-t] set font size of tails`, WrapperType.INFO))
        ns.tprint(wrapper(`[-a] set line height`, WrapperType.INFO))
        ns.tprint(wrapper(`[-r] reset to default`, WrapperType.INFO))
        ns.tprint(wrapper(`[-p] print current config`, WrapperType.INFO))
        return
    }

    if (flags['r']) {
        ns.ui.resetStyles()
        return
    }

    if (flags['p']) {
        ns.tprint(ns.ui.getStyles())
        return
    }

    if (flags['s']) ns.ui.setStyles({ ...ns.ui.getStyles(), fontSize: Number(flags['s']) })
    if (flags['f']) ns.ui.setStyles({ ...ns.ui.getStyles(), fontFamily: flags['f'] })
    if (flags['t']) ns.ui.setStyles({ ...ns.ui.getStyles(), tailFontSize: Number(flags['t']) })
    if (flags['a']) ns.ui.setStyles({ ...ns.ui.getStyles(), lineHeight: Number(flags['a']) })
}
