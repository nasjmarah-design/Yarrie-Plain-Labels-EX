function createStickerSelection(grid, selectAll, clear, onChange)
{
    const selected = new Set();
    const buttons = [];
    function render()
    {
        buttons.forEach((button, slot) => button.setAttribute('aria-pressed', String(selected.has(slot))));
        onChange();
    }
    for (let slot = 0; slot < 16; slot++)
    {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = String(slot + 1);
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () =>
        {
            if (selected.has(slot)) selected.delete(slot);
            else selected.add(slot);
            render();
        });
        buttons.push(button);
        grid.append(button);
    }
    selectAll.onclick = () =>
    {
        for (let slot = 0; slot < 16; slot++) selected.add(slot);
        render();
    };
    clear.onclick = () =>
    {
        selected.clear();
        render();
    };
    return { slots: () => Array.from(selected).sort((a, b) => a - b) };
}
