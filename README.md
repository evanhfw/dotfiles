# dotfiles

Chezmoi-managed dotfiles. Target: **macOS**, **Ubuntu 26.04**, **Arch Linux**.

## Bootstrap

```bash
# 1. pasang chezmoi
#    Ubuntu: sudo apt install chezmoi   (atau: sh -c "$(curl -fsLS get.chezmoi.io)")
#    Arch:   sudo pacman -S chezmoi
#    macOS:  brew install chezmoi

# 2. cache password sudo DULU (script install paket butuh root)
sudo -v

# 3. clone + apply (script install paket ikut jalan)
chezmoi init --apply git@github.com:evanhfw/dotfiles.git
```

`chezmoi init --apply` melakukan:
1. clone repo ini ke `~/.local/share/chezmoi`
2. render template + copy file ke home (`chezmoi apply`)
3. jalankan `run_onchange_before_install-packages.sh.tmpl` → install paket
4. jalankan `run_onchange_after_mise-install.sh.tmpl` → `mise install`

> Login shell **diubah ke zsh** oleh script install (step 3) kalau belum.
> Log out / login ulang setelah bootstrap selesai.

### Kalau `sudo` belum ter-cache

Script install **tidak akan hang**. Dia mendeteksi `sudo -n true` gagal, lalu
melewati semua langkah root dengan pesan jelas — file config tetap ke-apply.
Setelah `sudo -v`, jalankan `chezmoi apply` lagi untuk memasang paketnya.

### Cek hasil

Di akhir script install ada dua laporan:
- tool CLI yang belum ada (`BELUM ADA: ...`)
- plugin zsh (`zsh-autosuggestions`, `zsh-syntax-highlighting`) — kalau hilang,
autosuggest & pewarnaan syntax **tidak aktif** tanpa pesan error apa pun,
karena `.zshrc` meng-source-nya secara senyap.

## Isi

| Path | Isi |
|---|---|
| `dot_zshenv` + `dot_config/shell/env.sh` + `dot_config/zsh/` | XDG dirs, shared `PATH` + `mise/shims`, `EDITOR=nvim`, zsh history/completion di XDG, carapace, eza/bat, zoxide, fzf, yazi, direnv, starship |
| `dot_config/mise/` | versi pinned: bun, node (LTS), pnpm, rust, uv |
| `dot_config/herdr/` | multiplexer: prefix `ctrl+space`, pane nav `ctrl+alt+hjkl` + arrows; plugin `vim-herdr-navigation` dipasang `run_onchange_after_herdr-plugins.sh` (dipin ke commit) |
| `dot_config/herdr-app/` | Herdr desktop: `keys.json`, `settings.json`, personal mods (`copy-mode`, `safe-close-pane`, `safe-close-tab`) |
| `dot_config/yazi/` | file manager: `linemode=size`, keymap |
| `dot_gemini/config/` | Antigravity CLI: `mcp_config.json.tmpl` (token via `.chezmoi.toml.tmpl`), plugins (`caveman`, `i-have-adhd`, `ponytail`) |

## Struktur penting

- **`.chezmoiignore`** — file yang tidak di-copy ke home (runtime state, scope per-OS)
- **`.chezmoiremove.tmpl`** — file yang dihapus dari home (sisa tmux lama)
- **`.gitignore`** — repo ini **PUBLIC**: kredensial & runtime state tidak pernah masuk
- **`run_onchange_*`** — idempotent; jalan ulang hanya kalau isinya berubah
  (`hash:` di header). Untuk memaksa jalan lagi: naikkan `# retry:` di
  `run_onchange_before_install-packages.sh.tmpl`.

## Setelah edit

```bash
chezmoi edit ~/.config/zsh/dot_zshrc   # edit dari source dir
chezmoi diff                            # lihat apa yang akan berubah
chezmoi apply
chezmoi cd && git add -A && git commit -m "..." && git push
```

## Secrets

Repo ini tidak menyimpan kredensial. Kalau butuh file rahasia, pakai
`chezmoi add --encrypt` (age). Kunci dekripsi di `~/.config/chezmoi/key.txt`
— **jangan** pernah di-commit.
