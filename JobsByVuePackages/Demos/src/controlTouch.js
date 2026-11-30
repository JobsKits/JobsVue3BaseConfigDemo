export function eventPoint(event) {
    const input = event;
    const touch = input.touches?.[0] ?? input.changedTouches?.[0];
    const x = touch?.clientX ?? touch?.pageX ?? touch?.x ?? input.clientX ?? input.detail?.x;
    const y = touch?.clientY ?? touch?.pageY ?? touch?.y ?? input.clientY ?? input.detail?.y;
    if (typeof x === 'number' && typeof y === 'number')
        return { x, y };
}
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
export function containsPoint(shape, point) {
    let inside = false;
    let previous = shape[shape.length - 1];
    for (const current of shape) {
        if (previous && (current.y > point.y) !== (previous.y > point.y)) {
            const edgeX = (previous.x - current.x) * (point.y - current.y) / (previous.y - current.y) + current.x;
            if (point.x < edgeX)
                inside = !inside;
        }
        previous = current;
    }
    return inside;
}
