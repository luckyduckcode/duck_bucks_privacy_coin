# Multistage docker build, requires docker 17.05

# builder stage
FROM ubuntu:20.04 as builder

RUN set -ex && \
    apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get --no-install-recommends --yes install \
        automake \
        autotools-dev \
        bsdmainutils \
        build-essential \
        ca-certificates \
        ccache \
        cmake \
        curl \
        git \
        libtool \
        pkg-config \
        gperf

WORKDIR /src
COPY . .

ARG NPROC
RUN set -ex && \
    git submodule init && git submodule update && \
    rm -rf build && \
    if [ -z "$NPROC" ] ; \
    then make -j$(nproc) depends target=x86_64-linux-gnu ; \
    else make -j$NPROC depends target=x86_64-linux-gnu ; \
    fi

# runtime stage
FROM ubuntu:20.04

RUN set -ex && \
    apt-get update && \
    apt-get --no-install-recommends --yes install ca-certificates && \
    apt-get clean && \
    rm -rf /var/lib/apt
COPY --from=builder /src/build/x86_64-linux-gnu/release/bin /usr/local/bin/
RUN mv /usr/local/bin/monerod /usr/local/bin/duckbucksd && \
    mv /usr/local/bin/monero-wallet-cli /usr/local/bin/duckbucks-wallet-cli

# Create duckbucks user
RUN adduser --system --group --disabled-password duckbucks && \
    mkdir -p /wallet /home/duckbucks/.duckbucks && \
    chown -R duckbucks:duckbucks /home/duckbucks/.duckbucks && \
    chown -R duckbucks:duckbucks /wallet

# Contains the blockchain
VOLUME /home/duckbucks/.duckbucks

# Generate your wallet via accessing the container and run:
# cd /wallet
# duckbucks-wallet-cli
VOLUME /wallet

EXPOSE 48080
EXPOSE 48081

# switch to user duckbucks
USER duckbucks

ENTRYPOINT ["duckbucksd"]
CMD ["--p2p-bind-ip=0.0.0.0", "--p2p-bind-port=48080", "--rpc-bind-ip=0.0.0.0", "--rpc-bind-port=48081", "--non-interactive", "--confirm-external-bind"]
