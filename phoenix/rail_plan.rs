//! Read-only diagnostic for the real Phoenix server rail and its parents.
//! Compiled into upstream sigscan; does not install hooks or mutate the image.
use phoenix_sigs::{index::Index, locate::{channel, rail}};

pub fn report(ix: &Index<'_>, base: usize) {
    let show = |name: &str, address: usize| {
        println!("{name}: {address:#x} (RVA {:#x})", address.wrapping_sub(base));
    };
    let walk = |name: &str, address: usize| {
        show(name, address);
        let mut frontier = vec![address];
        let mut seen = std::collections::BTreeSet::new();
        for depth in 0..4 {
            let mut next = Vec::new();
            for address in frontier {
                if !seen.insert(address) { continue; }
                if let Ok(func) = ix.func(address) {
                    println!("  depth {depth}: {func:?}, {} bytes, {} callers", func.size(), func.callers().len());
                    for caller in func.callers().iter().take(12) {
                        println!("    caller {:#x} (RVA {:#x}), {} bytes", caller.start, caller.start.wrapping_sub(base), caller.size());
                        next.push(caller.start);
                    }
                }
            }
            next.sort_unstable();
            next.dedup();
            next.truncate(32);
            frontier = next;
        }
    };
    match rail::item(ix) {
        Ok(address) => walk("rail entry renderer", address),
        Err(error) => println!("rail entry locator unavailable: {error}"),
    }
    match rail::list(ix) {
        Ok(list) => {
            walk("rail render", list.render);
            show("remeasure", list.remeasure);
            println!("virtual list state field: {:#x}; borrow offset: {:#x}", list.field, list.borrow);
        }
        Err(error) => println!("rail list locator unavailable: {error}"),
    }
    match channel::channel_sidebar(ix) {
        Ok(sidebar) => {
            walk("sidebar publish", sidebar.publish);
            walk("rail width getter", sidebar.rail);
            show("sidebar width getter", sidebar.width);
            show("channel column getter", sidebar.column);
            println!("sidebar gate: {:?}", sidebar.gate);
        }
        Err(error) => println!("sidebar locator unavailable: {error}"),
    }
}
