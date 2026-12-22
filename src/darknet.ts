import { NS } from '@ns'

// TODO: implement darknet.js
export async function main(ns: NS) {
    // It seems that every server has its own password
    // I don't know if they change over resets on augmentations or bitnodes

    // simple step by step
    //
    // get a list of servers, the same way you get the normal ones
    // const servers = new Map<string, string[]>
    // key: server name
    // value: path to it (current one, because it changes everytime)
    //
    // for each server
    // get server information
    // check model
    // test the model against the model function
    // try to auth
    //
    // if we are in, check for .cache and claim it by running it
    // also, check for more files and print them and their content in a nice list
    // so you can check it later and get any information they might give
    // such as: dogs names, other servers passwords, common passwords...

    const defaults = [
        'admin',
        'password',
        '0000',
        '12345',
        '159753',
        'aaaaaa',
        'ginger',
        'princess',
        'joshua',
        'cheese',
        'amanda',
        'summer',
        'love',
        'ashley',
        '6969',
        'nicole',
        'chelsea',
        'biteme',
        'matthew',
        'sunshine',
        'iloveyou',
        '2000',
        'charlie',
        'robert',
        'thomas',
        'hockey',
        'ranger',
        'daniel',
        'starwars',
        '112233',
        'george',
        'computer',
        'michelle',
        'jessica',
    ]

    const target = ''
    const info = ns.dnet.getServerDetails(target)

    // DeskMemo_3.1: gives password at data
    function deskMemo(data: string) {
        // parse hint
        //
        // try password
    }

    // FreshInstall_1.0: is usually the factory default ones
    // The factory default is usually one of admin, password, 0000, 12345.
    //
    // Some common passwords include 159753, aaaaaa, ginger, princess, joshua, cheese, amanda, summer, love, ashley, 6969, nicole, chelsea, biteme, matthew
    // Some common passwords include sunshine, iloveyou, 2000, charlie, robert, thomas, hockey, ranger, daniel, starwars, 112233, george, computer, michelle, jessica
    // Lorem ipsum dolor sit amet, consectetur adipiscing elit.
    function freshIntall() {
        // loop through defaults / commons
        for (const pass of defaults) {
            // try to authenticate
        }
    }

    // CloudBlare(tm): gives the passwrod at data, but with another characters
    // you just got to remove these characters
    function cloudBlare(data: string) {
        // parse data
        //
        // try to auth
    }

    // ZeroLogon: blank password
    function zeroLogon() {
        return ''
    }

    // OctantVoxel: gives the password at a base b and you have to transform it
    // to base 10
    function octantVoxel(data: any[]) {
        let base = data[0] as number
        let base10 = 0
        let stringfy = data[1].toString()
        for (let i = 0; i < stringfy.length; i++) {
            const actualDigit = Number(stringfy[stringfy.length - i - 1])
            base10 += base ** i * actualDigit
        }
        return base10
    }

    // OpenWebAccessPoint: undiscovered, but it already gave me the password at a log
    // gave me 2 answers in the logs, but they were kinda hard to spot...
    function openWebAccessPoint() {
        // return null
    }

    // PHP 5.4: n is given in data and password is a combination of the digits
    // in n in some order
    function php(data: string) {
        // parse data to number
        //
        // check every combination of the number given in data
    }

    // NIL: trying this password gives you data as a list of: yes or yesn't
    // meaning the digit in that spot is correct or no
    function nil() {
        // first test 0 for every spot in the password
        //
        // based on the return list, change or changen't the value of the spot
    }

    // Factori-Os: gives the length and if n is divisible by d
    function factoriOs() {
        // check every combination?
        //
    }

    // DeepGreen: gives matching number and position correct number
    function deepGreen() {
        // first test 0 for every spot in the password
        //
        // based on matching and pos correct change the number configuration
    }

    // BellaCuore: gives a roman number at data and we just have to parse it
    function bellaCuore(data: string) {
        // parse the roman number
    }

    // Laika4: dogs names
    function laika4() {
        const dogs = ['fido', 'spot', 'rover', 'max']

        // try every dog name with the same lenght given
    }

    // cache-note-1.lit
    // eGeoCacheing?
    // I've heard there are valuable .cache files to find out in the dark net.
    //
    // secrets.data.txt
    // The password for crack_hydro.tech contains 9 and 7
    //
    // factory-default.lit
    // Factory Default
    // The factory default is usually one of admin, password, 0000, 12345.
    //
    // cache-note-2.lit
    // Cache the Flag
    // I ran this .cache file I found and it had crazy stuff in it!
    //
    // password.data.txt
    // The password for giga::phantom contains 8 and 9
    //
    // notes.data.txt
    // Do you smell something burning?
    //
    // partial-password-jutsu.lit
    // Partial Password Jutsu
    // There is a type of server that will tell you if you get some parts of the password correct.
    //
    // credentials.data.txt
    // The password for crypto%tech contains 1 and 6
    //
    // darkweb-rebooted-again.lit
    // Darkweb server rebooted
    // Darkweb servers are known to reboot sometimes, requiring scripts to be restarted.
    //
    // dreams.data.txt
    // NeuroFlux Governors are now required for all Fulcrum employees.
    //
    // factory-default.lit
    // Factory Default
    // The factory default is usually one of admin, password, 0000, 12345.
    //
    // search_history.data.txt
    // Apparently the secret to intelligence is just... to do a lot of ass?
    //
    // statis-link.lit
    // Try the best new thing in web surfing: the Stasis Link!
    // Tired of the server you are on restarting or moving? You need to try our latest networking tool, the Stasis Link!
    // With the click of a `ns.dnet.setStasisLink()`, you, too, can sleep soundly knowing that that server is not gonna go anywhere.
    // Limited time only! While `ns.dnet.getStasisLinkLimit()` lasts!
    //
    // THE_TRUTH.data.lit
    // n00dles is by far the best hacking target. At least, if you like ramen.
    //
    // The password for bytesecurity contains 3 and 3
    //
    // Dog Name Ideas
    // What should I name my dog? Maybe fido, spot, rover, max?
    // fido, spot, rover, max?
}
