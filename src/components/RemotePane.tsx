import type { ComponentProps } from "react";
import { Columns2, X } from "lucide-react";
import type { Category, ConnectResult, Connection } from "../api";
import { FilePane } from "./FilePane";

type Props = Omit<ComponentProps<typeof FilePane>, "title" | "actions" | "info" | "color"> & {
  connection: Connection;
  /** Shown name: the connection name, numbered when both panes show it. */
  name: string;
  category: Category | undefined;
  session: ConnectResult;
  onDisconnect: () => void;
  onOpenInOther: () => void;
};

export function RemotePane({ connection, name, category, session, onDisconnect, onOpenInOther, ...paneProps }: Props) {
  const { capabilities } = session;
  return (
    <FilePane
      {...paneProps}
      home={session.home}
      color={category?.color}
      title={
        <span className="remote-title" title={connection.name}>
          {name}
          {category && (
            <span className="category-badge" style={{ background: category.color }}>
              {category.name}
            </span>
          )}
        </span>
      }
      actions={
        <>
          <button
            className="icon-button"
            title="Apri questa cartella anche nell'altro pannello (stessa connessione)"
            aria-label="Apri nell'altro pannello"
            onClick={onOpenInOther}
          >
            <Columns2 size={16} strokeWidth={1.75} />
          </button>
          <button className="icon-button" title="Chiudi il pannello" aria-label="Chiudi il pannello" onClick={onDisconnect}>
            <X size={16} strokeWidth={1.75} />
          </button>
        </>
      }
      info={
        capabilities.shell
          ? `Shell ${capabilities.os ?? ""} · ${capabilities.commands.join(", ")}`
          : capabilities.probed
            ? "Account solo SFTP"
            : "Solo SFTP (su Windows i comandi shell sono disattivati)"
      }
    />
  );
}
