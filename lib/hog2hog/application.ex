defmodule Hog2hog.Application do
  # See https://hexdocs.pm/elixir/Application.html
  # for more information on OTP Applications
  @moduledoc false

  use Application

  @impl true
  def start(_type, _args) do
    children = [
      Hog2hogWeb.Telemetry,
      Hog2hog.Repo,
      {DNSCluster, query: Application.get_env(:hog2hog, :dns_cluster_query) || :ignore},
      {Phoenix.PubSub, name: Hog2hog.PubSub},
      # Start a worker by calling: Hog2hog.Worker.start_link(arg)
      # {Hog2hog.Worker, arg},
      # Start to serve requests, typically the last entry
      Hog2hogWeb.Endpoint
    ]

    # See https://hexdocs.pm/elixir/Supervisor.html
    # for other strategies and supported options
    opts = [strategy: :one_for_one, name: Hog2hog.Supervisor]
    Supervisor.start_link(children, opts)
  end

  # Tell Phoenix to update the endpoint configuration
  # whenever the application is updated.
  @impl true
  def config_change(changed, _new, removed) do
    Hog2hogWeb.Endpoint.config_change(changed, removed)
    :ok
  end
end
