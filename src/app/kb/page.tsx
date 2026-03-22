"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
// import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { messageSchema } from "@/schema/messageSchema";
import { apiResponseSchema } from "@/types/apiResponse";
import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import { Loader2, MoonStar, Sun } from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export default function Sendmessage() {
  const [dark, setDark] = useState(true);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  // console.log(param.username);
  // console.log(suggestMessage);
  // console.log(suggestions);

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      content: "",
      createdAt: new Date(),
    },
  });
  async function messageSender(data: z.infer<typeof messageSchema>) {
    setMessage("");
    setIsSending(true);
    try {
      // console.log(param.username, data.content);
      const response = await axios.post("../../api/sendMessage", {
        username: "public",
        content: data.content,
      });
      // console.log(response);
      if (response.data.success) {
        setMessage(response.data.message);
        toast({
          title: `messaged sent successfully.`,
          description: response.data.message,
          className: `rounded-xl ${dark ? "bg-black text-white border-white" : "bg-white text-black border-black"}`,
        });
      } else {
        setMessage(response.data.message);
      }
    } catch (error: any) {
      console.log(error);
      const err = error as AxiosError<apiResponseSchema>;
      toast({
        title: "failed",
        description:
          (err.response?.data.message || error.message) === "Network Error"
            ? "failed to send message, please check your internet connection"
            : err.response?.data.message || error.message,
        variant: "destructive",
      });
      setMessage(
        (err.response?.data.message || error.message) === "Network Error"
          ? "failed to send messages, please check your internet connection"
          : err.response?.data.message || error.message,
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <main
        className={`h-screen pt-10 px-10 md:px-32 lg:px-40 ${dark ? "bg-black text-white border-white" : "bg-white text-black border-black"}`}
      >
        <section className="flex flex-col items-center ">
          <div className="w-full flex justify-between items-center p-4">
            <div />
            <div
              onClick={() => setDark((state) => !state)}
              className={`p-2 border rounded-3xl ${dark ? "bg-black text-white border-white" : "bg-white text-black border-black"}`}
            >
              {dark ? <MoonStar /> : <Sun />}
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-center tracking-tight lg:text-6xl my-10">
            Public Profile Link
          </h1>
          <h2 className="self-start">Send your anonymous message publicly</h2>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(messageSender)}
              className="space-y-8 w-full"
            >
              <FormField
                name="content"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder="Type your anonymous message here."
                        value={form.getValues("content")}
                        className="mb-4 mt-2 h-16 rounded-xl"
                      />
                      {/* <Input
												{...field}
												placeholder="Anonymous Message"
											/> */}
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {message && (
                <p
                  className={`${message === `the message is sent successfully` ? "text-green-500" : "text-red-500"} `}
                >
                  {message}
                </p>
              )}
              <div className="flex flex-col">
                <Button type="submit" className="self-center border rounded-xl">
                  {isSending ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Sending
                    </>
                  ) : (
                    "Send it"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </section>
      </main>
    </>
  );
}
