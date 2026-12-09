# ~/.config/shell/env.sh — SATU sumber kebenaran untuk environment shell.
#
# Di-source oleh zsh (~/.zshenv & ~/.config/zsh/.zshenv) dan bash (~/.bashrc).
# Karena .zshenv dibaca SETIAP invocation (interaktif maupun tidak), file ini
# harus POSIX-sh compatible dan TANPA output.

# --- XDG base directories ---------------------------------------------------
export XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$HOME/.config}"
export XDG_DATA_HOME="${XDG_DATA_HOME:-$HOME/.local/share}"
export XDG_CACHE_HOME="${XDG_CACHE_HOME:-$HOME/.cache}"
export XDG_STATE_HOME="${XDG_STATE_HOME:-$HOME/.local/state}"

# --- Toolchain dirs dipindah ke XDG (bukan dotfile di $HOME) ---------------
export CARGO_HOME="${CARGO_HOME:-$XDG_CONFIG_HOME/cargo}"
export RUSTUP_HOME="${RUSTUP_HOME:-$XDG_CONFIG_HOME/rustup}"
export GOPATH="${GOPATH:-$XDG_DATA_HOME/go}"
export DOCKER_CONFIG="${DOCKER_CONFIG:-$XDG_CONFIG_HOME/docker}"
export NPM_CONFIG_USERCONFIG="${NPM_CONFIG_USERCONFIG:-$XDG_CONFIG_HOME/npm/npmrc}"
export NVM_DIR="${NVM_DIR:-$XDG_DATA_HOME/nvm}"
export TERMINFO="${TERMINFO:-${XDG_DATA_HOME}/terminfo}"
export TERMINFO_DIRS="${XDG_DATA_HOME}/terminfo:${TERMINFO:+$TERMINFO:}/usr/share/terminfo"

# --- Editor -----------------------------------------------------------------
export EDITOR=nvim
export VISUAL=nvim

# --- App configs yang membaca XDG -------------------------------------------
export PI_CODING_AGENT_DIR="${PI_CODING_AGENT_DIR:-$XDG_CONFIG_HOME/pi/agent}"
export CLAUDE_CONFIG_DIR="${CLAUDE_CONFIG_DIR:-$XDG_CONFIG_HOME/claude}"

# --- PATH -------------------------------------------------------------------
path_dedupe() {
  _pd_out=""
  _pd_old_ifs=$IFS
  IFS=:
  for _pd_p in $PATH; do
    [ -n "$_pd_p" ] || continue
    case ":$_pd_out:" in
      *":$_pd_p:"*) ;;
      *) _pd_out="${_pd_out:+$_pd_out:}$_pd_p" ;;
    esac
  done
  IFS=$_pd_old_ifs
  PATH=$_pd_out
  unset _pd_out _pd_old_ifs _pd_p
}

for _pd_d in \
  "$HOME/.fzf/bin" \
  "$GOPATH/bin" \
  "$HOME/bin" \
  "$HOME/.brv-cli/bin" \
  "$HOME/.cache/.bun/bin" \
  "$HOME/.opencode/bin" \
  "$HOME/.bun/bin" \
  "$HOME/.hermes/node/bin" \
  "$HOME/.local/bin"; do
  [ -d "$_pd_d" ] || continue
  case ":$PATH:" in
    *":$_pd_d:"*) ;;
    *) PATH="$_pd_d:$PATH" ;;
  esac
done
unset _pd_d

if [ -d "$XDG_DATA_HOME/mise/shims" ]; then
  case ":$PATH:" in
    *":$XDG_DATA_HOME/mise/shims:"*) ;;
    *) PATH="$XDG_DATA_HOME/mise/shims:$PATH" ;;
  esac
fi

path_dedupe
unset -f path_dedupe
export PATH

[ -f "$CARGO_HOME/env" ] && . "$CARGO_HOME/env"
