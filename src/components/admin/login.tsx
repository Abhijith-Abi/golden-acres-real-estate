"use client";
import { useStaffRoute } from "@/components/admin/use-staff-route";
import Image from "next/image";
import { useState, useTransition } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "@/components/ui/input-group";
import { signIn } from "@/app/staff/[accessKey]/actions";
import { Brand } from "./admin-shell";

export function Login() {
  const { accessKey } = useStaffRoute();
  const [message, setMessage] = useState(""),
    [busy, start] = useTransition(),
    [visible, setVisible] = useState(false);
  return (
    <div className="studio-login">
      <div className="studio-photo">
        <Image
          src="/properties/chanthavila-3bhk-villa/02-living-room.jpg"
          alt="Living room of the Chanthavila villa"
          fill
          priority
          sizes="(min-width: 800px) 51vw, 100vw"
        />
        <Brand />
        <p>
          Chanthavila villa<small>Kazhakootam, Trivandrum</small>
        </p>
      </div>
      <div className="studio-auth">
        <form
          action={(data) =>
            start(async () => {
              try {
                setMessage(await signIn(accessKey, data));
              } catch {
                setMessage("Sign-in failed. Please try again.");
              }
            })
          }
        >
          <h1>Staff sign-in</h1>
          <p>Sign in to manage the Golden Acres website.</p>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="email">Email address</FieldLabel>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="password"
                  name="password"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  required
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    variant="ghost"
                    size="icon-sm"
                    type="button"
                    onClick={() => setVisible(!visible)}
                    aria-label={visible ? "Hide password" : "Show password"}
                  >
                    {visible ? <EyeOff /> : <Eye />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
          <FieldError>{message}</FieldError>
          <Button className="studio-primary" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            <ArrowRight />
          </Button>
        </form>
      </div>
    </div>
  );
}
